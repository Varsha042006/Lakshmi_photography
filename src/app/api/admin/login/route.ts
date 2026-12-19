import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  ADMIN_SESSION_COOKIE,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, sanitizeString } from "@/utils/validation";
import { getFirebaseAdmin } from "@/lib/firebase-admin";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Option A: Firebase ID Token sign-in (with custom claim verification)
    if (typeof body.idToken === "string" && body.idToken.trim()) {
      const admin = await getFirebaseAdmin();
      if (!admin) {
        return NextResponse.json(
          { error: "Firebase Admin SDK is not configured on this server." },
          { status: 400 }
        );
      }

      const decoded = await admin.auth.verifyIdToken(body.idToken);
      if (decoded.admin !== true && decoded.role !== "admin") {
        return NextResponse.json(
          { error: "Access denied. Administrator role is required." },
          { status: 403 }
        );
      }

      const email = (decoded.email || "").toLowerCase();
      let [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!user) {
        [user] = await db
          .insert(users)
          .values({
            email,
            name: (decoded.name as string) || "Administrator",
            passwordHash: "firebase-auth-managed",
            role: "admin",
            firebaseUid: decoded.uid,
          })
          .returning();
      }

      const token = signSessionToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: "admin",
      });

      const response = NextResponse.json({
        user: { email: user.email, name: user.name, role: "admin" },
      });

      response.cookies.set(ADMIN_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    // Option B: Standard email + password sign-in
    const email = sanitizeString(body.email, 140).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (
      !user ||
      user.role !== "admin" ||
      !verifyPassword(password, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}

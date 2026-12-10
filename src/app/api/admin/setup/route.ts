import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  ADMIN_SESSION_COOKIE,
  hasAnyAdminAccount,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { isValidEmail, sanitizeString } from "@/utils/validation";
import { syncDocumentToFirestore } from "@/lib/firestore";

export async function POST(request: NextRequest) {
  try {
    const alreadyExists = await hasAnyAdminAccount();
    if (alreadyExists) {
      return NextResponse.json(
        {
          error:
            "Administrator setup is already complete. Public registration is disabled.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = sanitizeString(body.name, 100);
    const email = sanitizeString(body.email, 140).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter the administrator name." },
        { status: 400 }
      );
    }

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid administrator email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const passwordHash = hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role: "admin",
      })
      .returning();

    await syncDocumentToFirestore("users", String(created.id), {
      email: created.email,
      name: created.name,
      role: "admin",
      createdAt: created.createdAt.toISOString(),
    });

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
    });

    const response = NextResponse.json(
      {
        user: {
          email: created.email,
          name: created.name,
          role: created.role,
        },
      },
      { status: 201 }
    );

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("POST /api/admin/setup error:", error);
    return NextResponse.json(
      { error: "Failed to initialize administrator account" },
      { status: 500 }
    );
  }
}

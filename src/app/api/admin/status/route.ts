import { NextResponse } from "next/server";
import { getAdminFromSessionCookie, hasAnyAdminAccount } from "@/lib/auth";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { isFirebaseClientConfigured } from "@/lib/firebase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [hasAdmin, session] = await Promise.all([
      hasAnyAdminAccount(),
      getAdminFromSessionCookie(),
    ]);

    return NextResponse.json({
      hasAdmin,
      authenticated: Boolean(session),
      user: session
        ? {
            email: session.email,
            name: session.name,
            role: session.role,
          }
        : null,
      firebaseConfigured:
        isFirebaseAdminConfigured() && isFirebaseClientConfigured(),
    });
  } catch (error) {
    console.error("GET /api/admin/status error:", error);
    return NextResponse.json(
      { error: "Failed to check admin status" },
      { status: 500 }
    );
  }
}

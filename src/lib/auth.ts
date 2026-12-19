import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, count } from "drizzle-orm";
import { getFirebaseAdmin } from "./firebase-admin";

export const ADMIN_SESSION_COOKIE = "lp_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const configured =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY;
  if (configured) return configured;

  // Deterministic fallback derived from DATABASE_URL for local/preview environments
  const base = process.env.DATABASE_URL || "lakshmi-photography-local-dev";
  return crypto
    .createHash("sha256")
    .update(`lp-session-key:${base}`)
    .digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, "hex");
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: string;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature) return null;

    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!payload.exp || Date.now() > payload.exp) return null;
    if (payload.role !== "admin") return null;

    return payload;
  } catch {
    return null;
  }
}

export async function getAdminFromSessionCookie(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  // Confirm user still exists with role === 'admin'
  const [user] = await db
    .select({ id: users.id, role: users.role, email: users.email, name: users.name })
    .from(users)
    .where(eq(users.id, payload.userId))
    .limit(1);

  if (!user || user.role !== "admin") return null;
  return payload;
}

export async function requireAdmin(
  request?: NextRequest
): Promise<SessionPayload | null> {
  // 1. Check Bearer Firebase ID Token if provided
  const authHeader = request?.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();
    const admin = await getFirebaseAdmin();
    if (admin && idToken) {
      try {
        const decoded = await admin.auth.verifyIdToken(idToken);
        if (decoded.admin === true || decoded.role === "admin") {
          return {
            userId: 0,
            email: decoded.email || "admin@lakshmiphotography",
            name: (decoded.name as string) || "Administrator",
            role: "admin",
            exp: decoded.exp * 1000,
          };
        }
      } catch {
        return null;
      }
    }
  }

  // 2. Check signed HTTP-only session cookie
  return await getAdminFromSessionCookie();
}

export async function hasAnyAdminAccount(): Promise<boolean> {
  const result = await db
    .select({ value: count() })
    .from(users)
    .where(eq(users.role, "admin"));
  return (result[0]?.value ?? 0) > 0;
}

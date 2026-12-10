import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureInitialData } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { sanitizeMultiline, sanitizeString, isValidEmail } from "@/utils/validation";
import { syncDocumentToFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureInitialData();
    const [row] = await db.select().from(settings).limit(1);
    return NextResponse.json({ settings: row || null });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Failed to load website settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureInitialData();
    const body = await request.json();
    const [existing] = await db.select().from(settings).limit(1);
    if (!existing) {
      return NextResponse.json({ error: "Settings not found" }, { status: 404 });
    }

    const email = sanitizeString(body.email, 120) || existing.email;
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const updatedData = {
      businessName:
        sanitizeString(body.businessName, 120) || existing.businessName,
      phone: sanitizeString(body.phone, 20) || existing.phone,
      whatsapp: sanitizeString(body.whatsapp, 20) || existing.whatsapp,
      email,
      location: sanitizeString(body.location, 160) || existing.location,
      tagline: sanitizeString(body.tagline, 160) || existing.tagline,
      heroHeadline:
        sanitizeString(body.heroHeadline, 160) || existing.heroHeadline,
      heroSubtitle:
        sanitizeString(body.heroSubtitle, 200) || existing.heroSubtitle,
      aboutHeadline:
        sanitizeString(body.aboutHeadline, 160) || existing.aboutHeadline,
      aboutStory:
        sanitizeMultiline(body.aboutStory, 2000) || existing.aboutStory,
      socialLinks: {
        instagram: sanitizeString(body.socialLinks?.instagram, 300),
        facebook: sanitizeString(body.socialLinks?.facebook, 300),
        youtube: sanitizeString(body.socialLinks?.youtube, 300),
      },
      updatedAt: new Date(),
    };

    const [updated] = await db
      .update(settings)
      .set(updatedData)
      .where(eq(settings.id, existing.id))
      .returning();

    await syncDocumentToFirestore("settings", "site", updatedData);

    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { ensureInitialData } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { sanitizeMultiline, sanitizeString } from "@/utils/validation";
import { syncDocumentToFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await ensureInitialData();
    const includeInactive =
      request.nextUrl.searchParams.get("all") === "true";

    if (includeInactive) {
      const admin = await requireAdmin(request);
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const rows = await db
        .select()
        .from(services)
        .orderBy(asc(services.displayOrder), asc(services.id));
      return NextResponse.json({ services: rows });
    }

    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.displayOrder), asc(services.id));

    return NextResponse.json({ services: rows });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json(
      { error: "Failed to load services" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = sanitizeString(body.title, 120);
    const description = sanitizeMultiline(body.description, 1500);
    const imageUrl = sanitizeString(body.imageUrl, 600);

    if (!title || !description || !imageUrl) {
      return NextResponse.json(
        { error: "Title, description, and image are required" },
        { status: 400 }
      );
    }

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

    const features = Array.isArray(body.features)
      ? body.features
          .map((f: unknown) => sanitizeString(f, 120))
          .filter(Boolean)
      : [];

    const existing = await db.select({ id: services.id }).from(services);
    const displayOrder =
      typeof body.displayOrder === "number"
        ? body.displayOrder
        : existing.length + 1;

    const [created] = await db
      .insert(services)
      .values({
        slug,
        title,
        description,
        imageUrl,
        features,
        isActive: body.isActive !== false,
        displayOrder,
      })
      .returning();

    await syncDocumentToFirestore("services", String(created.id), {
      title: created.title,
      description: created.description,
      imageUrl: created.imageUrl,
      features: created.features,
      isActive: created.isActive,
      displayOrder: created.displayOrder,
    });

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json(
      { error: "Failed to create service" },
      { status: 500 }
    );
  }
}

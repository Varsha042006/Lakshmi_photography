import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { gallery, settings } from "@/db/schema";
import { and, asc, desc, eq } from "drizzle-orm";
import { ensureInitialData } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { sanitizeMultiline, sanitizeString } from "@/utils/validation";
import { UPLOAD_CATEGORIES } from "@/types";
import {
  deleteDocumentFromFirestore,
  syncDocumentToFirestore,
} from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await ensureInitialData();
    const category = request.nextUrl.searchParams.get("category");
    const includeUnpublished =
      request.nextUrl.searchParams.get("all") === "true";

    if (includeUnpublished) {
      const admin = await requireAdmin(request);
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const rows = await db
        .select()
        .from(gallery)
        .orderBy(asc(gallery.displayOrder), desc(gallery.createdAt));
      return NextResponse.json({ photos: rows });
    }

    const conditions = [eq(gallery.isPublished, true)];
    if (category && category !== "All" && category !== "All Photos") {
      conditions.push(eq(gallery.category, category));
    }

    const rows = await db
      .select()
      .from(gallery)
      .where(and(...conditions))
      .orderBy(asc(gallery.displayOrder), desc(gallery.createdAt));

    return NextResponse.json({ photos: rows });
  } catch (error) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json(
      { error: "Failed to load gallery photographs" },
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
    const title = sanitizeString(body.title, 140);
    const description = sanitizeMultiline(body.description, 800);
    const category = sanitizeString(body.category, 60);
    const imageUrl = sanitizeString(body.imageUrl, 600);
    const storagePath = sanitizeString(body.storagePath, 400);
    const aspectRatio =
      body.aspectRatio === "portrait" ? "portrait" : "landscape";

    if (!title || !imageUrl || !category) {
      return NextResponse.json(
        { error: "Title, category, and image URL are required" },
        { status: 400 }
      );
    }

    if (!UPLOAD_CATEGORIES.includes(category as (typeof UPLOAD_CATEGORIES)[number])) {
      return NextResponse.json(
        { error: "Invalid gallery category" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(gallery)
      .values({
        title,
        description,
        category,
        imageUrl,
        storagePath,
        aspectRatio,
        isPublished: body.isPublished !== false,
        isSample: false,
        displayOrder:
          typeof body.displayOrder === "number" ? body.displayOrder : 0,
      })
      .returning();

    await syncDocumentToFirestore("gallery", String(created.id), {
      title: created.title,
      description: created.description,
      category: created.category,
      imageUrl: created.imageUrl,
      storagePath: created.storagePath,
      isPublished: created.isPublished,
      createdAt: created.createdAt.toISOString(),
    });

    return NextResponse.json({ photo: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json(
      { error: "Failed to save gallery photograph" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const samplesOnly = request.nextUrl.searchParams.get("samples") === "true";
  if (!samplesOnly) {
    return NextResponse.json(
      { error: "Specify ?samples=true to remove sample photographs" },
      { status: 400 }
    );
  }

  try {
    const deletedRows = await db
      .delete(gallery)
      .where(eq(gallery.isSample, true))
      .returning({ id: gallery.id });

    await db
      .update(settings)
      .set({ samplesRemoved: true, updatedAt: new Date() });

    await Promise.all(
      deletedRows.map((row) =>
        deleteDocumentFromFirestore("gallery", String(row.id))
      )
    );

    return NextResponse.json({
      ok: true,
      deletedCount: deletedRows.length,
    });
  } catch (error) {
    console.error("DELETE /api/gallery error:", error);
    return NextResponse.json(
      { error: "Failed to remove sample photographs" },
      { status: 500 }
    );
  }
}

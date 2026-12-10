import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { gallery } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { sanitizeMultiline, sanitizeString } from "@/utils/validation";
import { deleteImageAsset } from "@/lib/storage";
import {
  deleteDocumentFromFirestore,
  syncDocumentToFirestore,
} from "@/lib/firestore";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const photoId = Number(id);
    if (!Number.isInteger(photoId) || photoId <= 0) {
      return NextResponse.json({ error: "Invalid photo ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(gallery)
      .where(eq(gallery.id, photoId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    const body = await request.json();
    const [updated] = await db
      .update(gallery)
      .set({
        title:
          body.title !== undefined
            ? sanitizeString(body.title, 140) || existing.title
            : existing.title,
        description:
          body.description !== undefined
            ? sanitizeMultiline(body.description, 800)
            : existing.description,
        category:
          body.category !== undefined
            ? sanitizeString(body.category, 60) || existing.category
            : existing.category,
        aspectRatio:
          body.aspectRatio === "portrait" || body.aspectRatio === "landscape"
            ? body.aspectRatio
            : existing.aspectRatio,
        isPublished:
          typeof body.isPublished === "boolean"
            ? body.isPublished
            : existing.isPublished,
        displayOrder:
          typeof body.displayOrder === "number"
            ? body.displayOrder
            : existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(gallery.id, photoId))
      .returning();

    await syncDocumentToFirestore("gallery", String(updated.id), {
      title: updated.title,
      description: updated.description,
      category: updated.category,
      imageUrl: updated.imageUrl,
      storagePath: updated.storagePath,
      isPublished: updated.isPublished,
    });

    return NextResponse.json({ photo: updated });
  } catch (error) {
    console.error("PATCH /api/gallery/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update photograph" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const photoId = Number(id);
    if (!Number.isInteger(photoId) || photoId <= 0) {
      return NextResponse.json({ error: "Invalid photo ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(gallery)
      .where(eq(gallery.id, photoId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    await db.delete(gallery).where(eq(gallery.id, photoId));
    await deleteImageAsset(existing.storagePath);
    await deleteDocumentFromFirestore("gallery", String(photoId));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/gallery/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete photograph" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { sanitizeMultiline, sanitizeString } from "@/utils/validation";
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
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    const body = await request.json();
    const features = Array.isArray(body.features)
      ? body.features
          .map((f: unknown) => sanitizeString(f, 120))
          .filter(Boolean)
      : existing.features;

    const [updated] = await db
      .update(services)
      .set({
        title:
          body.title !== undefined
            ? sanitizeString(body.title, 120) || existing.title
            : existing.title,
        description:
          body.description !== undefined
            ? sanitizeMultiline(body.description, 1500) || existing.description
            : existing.description,
        imageUrl:
          body.imageUrl !== undefined
            ? sanitizeString(body.imageUrl, 600) || existing.imageUrl
            : existing.imageUrl,
        features,
        isActive:
          typeof body.isActive === "boolean" ? body.isActive : existing.isActive,
        displayOrder:
          typeof body.displayOrder === "number"
            ? body.displayOrder
            : existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(services.id, serviceId))
      .returning();

    await syncDocumentToFirestore("services", String(updated.id), {
      title: updated.title,
      description: updated.description,
      imageUrl: updated.imageUrl,
      features: updated.features,
      isActive: updated.isActive,
      displayOrder: updated.displayOrder,
    });

    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error("PATCH /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update service" },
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
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
    }

    await db.delete(services).where(eq(services.id, serviceId));
    await deleteDocumentFromFirestore("services", String(serviceId));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete service" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { ENQUIRY_STATUSES } from "@/types";
import { sanitizeMultiline } from "@/utils/validation";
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
    const rowId = Number(id);
    if (!Number.isInteger(rowId) || rowId <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, rowId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    const body = await request.json();
    let nextStatus = existing.status;

    if (body.status !== undefined) {
      if (
        !ENQUIRY_STATUSES.includes(
          body.status as (typeof ENQUIRY_STATUSES)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Invalid enquiry status" },
          { status: 400 }
        );
      }
      nextStatus = body.status;
    }

    const nextNotes =
      body.adminNotes !== undefined
        ? sanitizeMultiline(body.adminNotes, 2000)
        : existing.adminNotes;

    const [updated] = await db
      .update(enquiries)
      .set({
        status: nextStatus,
        adminNotes: nextNotes,
        updatedAt: new Date(),
      })
      .where(eq(enquiries.id, rowId))
      .returning();

    await syncDocumentToFirestore("enquiries", updated.enquiryId, {
      status: updated.status,
      adminNotes: updated.adminNotes,
    });

    return NextResponse.json({ enquiry: updated });
  } catch (error) {
    console.error("PATCH /api/enquiries/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update enquiry" },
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
    const rowId = Number(id);
    if (!Number.isInteger(rowId) || rowId <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, rowId))
      .limit(1);

    if (existing) {
      await db.delete(enquiries).where(eq(enquiries.id, rowId));
      await deleteDocumentFromFirestore("enquiries", existing.enquiryId);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/enquiries/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete enquiry" },
      { status: 500 }
    );
  }
}

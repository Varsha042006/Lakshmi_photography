import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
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
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return NextResponse.json({ error: "Invalid review ID" }, { status: 400 });
    }

    const body = await request.json();
    const status = body.approvalStatus;
    if (status !== "approved" && status !== "rejected" && status !== "pending") {
      return NextResponse.json(
        { error: "Invalid approval status" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(reviews)
      .set({ approvalStatus: status, updatedAt: new Date() })
      .where(eq(reviews.id, reviewId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    await syncDocumentToFirestore("reviews", String(updated.id), {
      approvalStatus: updated.approvalStatus,
    });

    return NextResponse.json({ review: updated });
  } catch (error) {
    console.error("PATCH /api/reviews/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update review status" },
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
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return NextResponse.json({ error: "Invalid review ID" }, { status: 400 });
    }

    await db.delete(reviews).where(eq(reviews.id, reviewId));
    await deleteDocumentFromFirestore("reviews", String(reviewId));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete review" },
      { status: 500 }
    );
  }
}

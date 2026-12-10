import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { enquiries, gallery, reviews } from "@/db/schema";
import { count, desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { isFirebaseClientConfigured } from "@/lib/firebase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      [totalPhotosRow],
      [totalEnquiriesRow],
      [newEnquiriesRow],
      [confirmedBookingsRow],
      [pendingReviewsRow],
      [approvedReviewsRow],
      recentEnquiries,
    ] = await Promise.all([
      db.select({ value: count() }).from(gallery),
      db.select({ value: count() }).from(enquiries),
      db
        .select({ value: count() })
        .from(enquiries)
        .where(eq(enquiries.status, "New")),
      db
        .select({ value: count() })
        .from(enquiries)
        .where(eq(enquiries.status, "Confirmed")),
      db
        .select({ value: count() })
        .from(reviews)
        .where(eq(reviews.approvalStatus, "pending")),
      db
        .select({ value: count() })
        .from(reviews)
        .where(eq(reviews.approvalStatus, "approved")),
      db
        .select()
        .from(enquiries)
        .orderBy(desc(enquiries.createdAt))
        .limit(6),
    ]);

    return NextResponse.json({
      stats: {
        totalPhotographs: totalPhotosRow?.value ?? 0,
        totalEnquiries: totalEnquiriesRow?.value ?? 0,
        newEnquiries: newEnquiriesRow?.value ?? 0,
        confirmedBookings: confirmedBookingsRow?.value ?? 0,
        pendingReviews: pendingReviewsRow?.value ?? 0,
        approvedReviews: approvedReviewsRow?.value ?? 0,
        firebaseConfigured:
          isFirebaseAdminConfigured() && isFirebaseClientConfigured(),
      },
      recentEnquiries,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard overview" },
      { status: 500 }
    );
  }
}

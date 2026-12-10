import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import {
  checkRateLimit,
  sanitizeMultiline,
  sanitizeString,
} from "@/utils/validation";
import { EVENT_TYPES } from "@/types";
import { syncDocumentToFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get("all") === "true";

    if (includeAll) {
      const admin = await requireAdmin(request);
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const rows = await db
        .select()
        .from(reviews)
        .orderBy(desc(reviews.createdAt));
      return NextResponse.json({ reviews: rows });
    }

    // Public: ONLY administrator-approved reviews
    const rows = await db
      .select()
      .from(reviews)
      .where(eq(reviews.approvalStatus, "approved"))
      .orderBy(desc(reviews.createdAt));

    return NextResponse.json({ reviews: rows });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`review:${ip}`, 4, 120_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Please wait ${rate.retryAfterSec} seconds before submitting another review.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot anti-spam check
    if (body.website && String(body.website).trim() !== "") {
      return NextResponse.json({ error: "Submission rejected" }, { status: 400 });
    }

    const customerName = sanitizeString(body.customerName, 100);
    const eventType = sanitizeString(body.eventType, 80);
    const reviewText = sanitizeMultiline(body.reviewText, 1200);
    const rating = Number(body.rating);

    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!EVENT_TYPES.includes(eventType as (typeof EVENT_TYPES)[number])) {
      return NextResponse.json(
        { error: "Please select a valid event category." },
        { status: 400 }
      );
    }

    if (!reviewText || reviewText.length < 10) {
      return NextResponse.json(
        { error: "Please write a brief review of at least 10 characters." },
        { status: 400 }
      );
    }

    // Security: Always force approvalStatus to "pending" regardless of client payload
    const [created] = await db
      .insert(reviews)
      .values({
        customerName,
        rating,
        eventType,
        reviewText,
        approvalStatus: "pending",
      })
      .returning();

    await syncDocumentToFirestore("reviews", String(created.id), {
      customerName: created.customerName,
      rating: created.rating,
      eventType: created.eventType,
      reviewText: created.reviewText,
      approvalStatus: "pending",
      createdAt: created.createdAt.toISOString(),
    });

    return NextResponse.json(
      {
        review: created,
        message:
          "Thank you for sharing your experience! Your review has been submitted and will appear publicly once verified and approved.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to submit your review. Please try again." },
      { status: 500 }
    );
  }
}

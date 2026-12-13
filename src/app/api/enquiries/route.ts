import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { and, desc, eq, gte, ilike, or } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import {
  checkRateLimit,
  generateEnquiryId,
  isValidEmail,
  isValidIndianPhone,
  normalizeIndianPhone,
  sanitizeMultiline,
  sanitizeString,
} from "@/utils/validation";
import { EVENT_TYPES } from "@/types";
import { syncDocumentToFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const status = request.nextUrl.searchParams.get("status");
    const eventType = request.nextUrl.searchParams.get("eventType");
    const search = request.nextUrl.searchParams.get("q")?.trim();

    const conditions = [];
    if (status && status !== "All") {
      conditions.push(eq(enquiries.status, status));
    }
    if (eventType && eventType !== "All") {
      conditions.push(eq(enquiries.eventType, eventType));
    }
    if (search) {
      conditions.push(
        or(
          ilike(enquiries.customerName, `%${search}%`),
          ilike(enquiries.phone, `%${search}%`),
          ilike(enquiries.enquiryId, `%${search}%`),
          ilike(enquiries.eventLocation, `%${search}%`)
        )
      );
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(enquiries)
            .where(and(...conditions))
            .orderBy(desc(enquiries.createdAt))
        : await db
            .select()
            .from(enquiries)
            .orderBy(desc(enquiries.createdAt));

    return NextResponse.json({ enquiries: rows });
  } catch (error) {
    console.error("GET /api/enquiries error:", error);
    return NextResponse.json(
      { error: "Failed to load enquiries" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`enquiry:${ip}`, 6, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds before submitting again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot check for bots
    if (body.website && String(body.website).trim() !== "") {
      return NextResponse.json(
        { error: "Submission rejected" },
        { status: 400 }
      );
    }

    const customerName = sanitizeString(body.customerName, 120);
    const rawPhone = sanitizeString(body.phone, 24);
    const email = sanitizeString(body.email, 120);
    const eventType = sanitizeString(body.eventType, 80);
    const eventDate = sanitizeString(body.eventDate, 40);
    const eventLocation = sanitizeString(body.eventLocation, 200);
    const message = sanitizeMultiline(body.message, 1500);

    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!isValidIndianPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    const phone = normalizeIndianPhone(rawPhone);

    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address or leave it blank." },
        { status: 400 }
      );
    }

    if (!EVENT_TYPES.includes(eventType as (typeof EVENT_TYPES)[number])) {
      return NextResponse.json(
        { error: "Please select a valid event type." },
        { status: 400 }
      );
    }

    if (!eventDate) {
      return NextResponse.json(
        { error: "Please select your event date." },
        { status: 400 }
      );
    }

    if (!eventLocation || eventLocation.length < 2) {
      return NextResponse.json(
        { error: "Please enter your event location or city." },
        { status: 400 }
      );
    }

    // Prevent duplicate submissions within the last 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60_000);
    const [duplicate] = await db
      .select({ enquiryId: enquiries.enquiryId })
      .from(enquiries)
      .where(
        and(
          eq(enquiries.phone, phone),
          eq(enquiries.eventDate, eventDate),
          eq(enquiries.eventType, eventType),
          gte(enquiries.createdAt, tenMinutesAgo)
        )
      )
      .limit(1);

    if (duplicate) {
      return NextResponse.json(
        {
          error: `An enquiry for this event was already submitted recently (Reference: ${duplicate.enquiryId}). Our team will reach out shortly.`,
          enquiryId: duplicate.enquiryId,
        },
        { status: 409 }
      );
    }

    const enquiryId = generateEnquiryId();

    const [created] = await db
      .insert(enquiries)
      .values({
        enquiryId,
        customerName,
        phone,
        email,
        eventType,
        eventDate,
        eventLocation,
        message,
        status: "New",
        paymentStatus: "Not Paid",
        adminNotes: "",
      })
      .returning();

    await syncDocumentToFirestore("enquiries", created.enquiryId, {
      enquiryId: created.enquiryId,
      customerName: created.customerName,
      phone: created.phone,
      email: created.email,
      eventType: created.eventType,
      eventDate: created.eventDate,
      eventLocation: created.eventLocation,
      message: created.message,
      status: created.status,
      paymentStatus: created.paymentStatus,
      adminNotes: created.adminNotes,
      createdAt: created.createdAt.toISOString(),
    });

    return NextResponse.json(
      {
        enquiry: {
          id: created.id,
          enquiryId: created.enquiryId,
          customerName: created.customerName,
          phone: created.phone,
          eventType: created.eventType,
          eventDate: created.eventDate,
          eventLocation: created.eventLocation,
          status: created.status,
          paymentStatus: created.paymentStatus,
        },
        note: "Submitting an enquiry does not automatically confirm a booking. Our team will contact you shortly to confirm availability.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    return NextResponse.json(
      { error: "Unable to submit your enquiry. Please try again or reach us on WhatsApp." },
      { status: 500 }
    );
  }
}

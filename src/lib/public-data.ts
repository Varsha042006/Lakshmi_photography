import { db } from "@/db";
import { gallery, reviews, services, settings } from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { ensureInitialData } from "./seed";
import type {
  GalleryItem,
  ReviewItem,
  ServiceItem,
  SiteSettings,
} from "@/types";

export async function getPublicSettings(): Promise<SiteSettings> {
  await ensureInitialData();
  const [row] = await db.select().from(settings).limit(1);
  if (!row) {
    return {
      id: 1,
      businessName: "Lakshmi Photography",
      phone: "9945940956",
      whatsapp: "919945940956",
      email: "kumararun6643@gmail.com",
      location: "Honda Circle, Davalpete, Davanagere, Karnataka",
      tagline: "Capturing Moments. Creating Memories.",
      heroHeadline: "Stories That Last Forever.",
      heroSubtitle: "Wedding & Event Photography | Davangere, Karnataka.",
      aboutHeadline: "Every Frame Tells a Story.",
      aboutStory:
        "At Lakshmi Photography in Davangere, we believe every celebration holds fleeting glances, quiet blessings, and joyful embraces that deserve to be remembered with grace.",
      socialLinks: {
        instagram: "https://instagram.com",
        facebook: "https://facebook.com",
        youtube: "https://youtube.com",
      },
      updatedAt: new Date().toISOString(),
    };
  }
  return {
    ...row,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getActiveServices(): Promise<ServiceItem[]> {
  await ensureInitialData();
  const rows = await db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.displayOrder), asc(services.id));

  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getPublishedGallery(): Promise<GalleryItem[]> {
  await ensureInitialData();
  const rows = await db
    .select()
    .from(gallery)
    .where(eq(gallery.isPublished, true))
    .orderBy(asc(gallery.displayOrder), desc(gallery.createdAt));

  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getApprovedReviews(): Promise<ReviewItem[]> {
  await ensureInitialData();
  const rows = await db
    .select()
    .from(reviews)
    .where(eq(reviews.approvalStatus, "approved"))
    .orderBy(desc(reviews.createdAt));

  return rows.map((r) => ({
    ...r,
    approvalStatus: r.approvalStatus as ReviewItem["approvalStatus"],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"),
  firebaseUid: text("firebase_uid"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const gallery = pgTable("gallery", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(),
  imageUrl: text("image_url").notNull(),
  storagePath: text("storage_path").notNull().default(""),
  aspectRatio: text("aspect_ratio").notNull().default("landscape"),
  isPublished: boolean("is_published").notNull().default(true),
  isSample: boolean("is_sample").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  enquiryId: text("enquiry_id").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  eventType: text("event_type").notNull(),
  eventDate: text("event_date").notNull(),
  eventLocation: text("event_location").notNull(),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("New"),
  paymentStatus: text("payment_status").notNull().default("Not Paid"),
  adminNotes: text("admin_notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  paymentId: text("payment_id").notNull().unique(),
  enquiryId: text("enquiry_id").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("INR"),
  paymentPurpose: text("payment_purpose").notNull(),
  paymentMethod: text("payment_method").notNull().default(""),
  paymentStatus: text("payment_status").notNull().default("Not Paid"),
  gateway: text("gateway").notNull().default("razorpay"),
  gatewayOrderId: text("gateway_order_id").notNull().default(""),
  gatewayPaymentId: text("gateway_payment_id").notNull().default(""),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const paymentWebhookEvents = pgTable("payment_webhook_events", {
  id: serial("id").primaryKey(),
  eventKey: text("event_key").notNull().unique(),
  eventType: text("event_type").notNull(),
  gatewayOrderId: text("gateway_order_id").notNull().default(""),
  gatewayPaymentId: text("gateway_payment_id").notNull().default(""),
  processedAt: timestamp("processed_at").defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  rating: integer("rating").notNull(),
  eventType: text("event_type").notNull(),
  reviewText: text("review_text").notNull(),
  approvalStatus: text("approval_status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
}

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull().default("Lakshmi Photography"),
  phone: text("phone").notNull().default("9945940956"),
  whatsapp: text("whatsapp").notNull().default("919945940956"),
  email: text("email").notNull().default("kumararun6643@gmail.com"),
  location: text("location").notNull().default("Honda Circle, Davalpete, Davanagere, Karnataka"),
  tagline: text("tagline")
    .notNull()
    .default("Capturing Moments. Creating Memories."),
  heroHeadline: text("hero_headline")
    .notNull()
    .default("Stories That Last Forever."),
  heroSubtitle: text("hero_subtitle")
    .notNull()
    .default("Wedding & Event Photography | Davangere, Karnataka."),
  aboutHeadline: text("about_headline")
    .notNull()
    .default("Every Frame Tells a Story."),
  aboutStory: text("about_story")
    .notNull()
    .default(
      "At Lakshmi Photography in Davangere, we believe every celebration holds fleeting glances, quiet prayers, and joyful embraces that deserve to be remembered with grace. With an artistic eye and a gentle presence, we preserve your most cherished milestones as timeless visual heirlooms."
    ),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    youtube: "https://youtube.com",
  }),
  samplesRemoved: boolean("samples_removed").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

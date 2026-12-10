export type GalleryCategory =
  | "All"
  | "Wedding"
  | "Bride Portraits"
  | "Groom Portraits"
  | "Engagement"
  | "Haldi"
  | "Naming Ceremony"
  | "Housewarming"
  | "Birthday"
  | "Other Celebrations";

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "All",
  "Wedding",
  "Bride Portraits",
  "Groom Portraits",
  "Engagement",
  "Haldi",
  "Naming Ceremony",
  "Housewarming",
  "Birthday",
  "Other Celebrations",
];

export const UPLOAD_CATEGORIES = GALLERY_CATEGORIES.filter(
  (c) => c !== "All"
) as Exclude<GalleryCategory, "All">[];

export const EVENT_TYPES = [
  "Wedding Full Package",
  "Engagement",
  "Pre-Wedding Shoot",
  "Naming Ceremony",
  "House Opening Ceremony",
  "Birthday Function",
  "Candid Photography",
  "Wedding Videography",
  "Other Functions",
] as const;

export type EventTypeOption = (typeof EVENT_TYPES)[number];

export const ENQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type ReviewApprovalStatus = "pending" | "approved" | "rejected";

export interface GalleryItem {
  id: number;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  storagePath: string;
  aspectRatio: string;
  isPublished: boolean;
  isSample: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  features: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryItem {
  id: number;
  enquiryId: string;
  customerName: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewItem {
  id: number;
  customerName: string;
  rating: number;
  eventType: string;
  reviewText: string;
  approvalStatus: ReviewApprovalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  id: number;
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  location: string;
  tagline: string;
  heroHeadline: string;
  heroSubtitle: string;
  aboutHeadline: string;
  aboutStory: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  updatedAt: string;
}

export interface DashboardOverviewStats {
  totalPhotographs: number;
  totalEnquiries: number;
  newEnquiries: number;
  confirmedBookings: number;
  pendingReviews: number;
  approvedReviews: number;
  firebaseConfigured: boolean;
}

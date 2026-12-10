import { db } from "@/db";
import { gallery, services, settings } from "@/db/schema";
import { and, count, eq, inArray, like, notLike, or } from "drizzle-orm";
import { SAMPLE_GALLERY_CATALOG, SERVICE_COVER_IMAGES } from "./imagery";

let seedingPromise: Promise<void> | null = null;
let seededInProcess = false;

const DEFAULT_SERVICES = [
  {
    slug: "wedding-full-package",
    title: "Wedding Full Package",
    description:
      "Complete editorial and traditional coverage of your sacred wedding celebrations—preserving every ritual, emotion, portrait, and cinema-style highlight with timeless elegance.",
    imageUrl: SERVICE_COVER_IMAGES["wedding-full-package"],
    features: [
      "Wedding photography",
      "Traditional photography",
      "Candid photography",
      "Wedding videography",
      "Couple portraits",
      "Family portraits",
      "Wedding highlights",
    ],
    isActive: true,
    displayOrder: 1,
  },
  {
    slug: "engagement",
    title: "Engagement",
    description:
      "Intimate storytelling of your promise together—from heartfelt ring ceremonies and refined couple portraits to joyous moments shared with both families.",
    imageUrl: SERVICE_COVER_IMAGES.engagement,
    features: [
      "Couple portraits",
      "Ring ceremony",
      "Family photographs",
      "Engagement event coverage",
    ],
    isActive: true,
    displayOrder: 2,
  },
  {
    slug: "naming-ceremony",
    title: "Naming Ceremony",
    description:
      "Gentle, patient documentation of your little one's Namakarana—capturing delicate cradle rituals, elders' blessings, and warm family portraits.",
    imageUrl: SERVICE_COVER_IMAGES["naming-ceremony"],
    features: [
      "Baby photography",
      "Family portraits",
      "Traditional ceremony coverage",
      "Event highlights",
    ],
    isActive: true,
    displayOrder: 3,
  },
  {
    slug: "house-opening-ceremony",
    title: "House Opening Ceremony",
    description:
      "Graceful coverage of your Griha Pravesha milestone—honoring traditional rituals, lamp-lighting moments, and the warmth of gathering inside your new home.",
    imageUrl: SERVICE_COVER_IMAGES["house-opening-ceremony"],
    features: [
      "Housewarming photography",
      "Traditional ceremony moments",
      "Family group photographs",
      "Event coverage",
    ],
    isActive: true,
    displayOrder: 4,
  },
  {
    slug: "birthday-functions",
    title: "Birthday Functions",
    description:
      "Vibrant, heartfelt coverage of milestone birthdays—preserving candid laughter, cake-cutting celebrations, and cherished portraits with loved ones.",
    imageUrl: SERVICE_COVER_IMAGES["birthday-functions"],
    features: [
      "Birthday celebrations",
      "Cake-cutting moments",
      "Family photographs",
      "Event highlights",
    ],
    isActive: true,
    displayOrder: 5,
  },
  {
    slug: "all-types-of-functions",
    title: "All Types of Functions",
    description:
      "Thoughtful photography tailored to anniversaries, family reunions, cultural ceremonies, and traditional gatherings across Davangere and Karnataka.",
    imageUrl: SERVICE_COVER_IMAGES["all-types-of-functions"],
    features: [
      "Anniversaries",
      "Family gatherings",
      "Cultural events",
      "Traditional functions",
      "Other special celebrations",
    ],
    isActive: true,
    displayOrder: 6,
  },
  {
    slug: "candid-photography",
    title: "Candid Photography",
    description:
      "Unposed, observant storytelling that captures genuine laughter, quiet tears, and spontaneous glances across weddings and family functions.",
    imageUrl: SERVICE_COVER_IMAGES["candid-photography"],
    features: [
      "Unposed storytelling",
      "Natural light portraits",
      "Emotion-first framing",
      "Pre-ceremony & ritual candids",
    ],
    isActive: true,
    displayOrder: 7,
  },
  {
    slug: "wedding-videography",
    title: "Wedding Videography",
    description:
      "Stabilized cinema-grade wedding filmmaking—weaving vows, music, family blessings, and atmospheric highlights into an heirloom film.",
    imageUrl: SERVICE_COVER_IMAGES["wedding-videography"],
    features: [
      "4K cinema coverage",
      "Gimbal & stabilized motion",
      "Ceremony & reception audio",
      "Curated highlight film",
    ],
    isActive: true,
    displayOrder: 8,
  },
  {
    slug: "pre-wedding-shoot",
    title: "Pre-Wedding Shoot",
    description:
      "Romantic outdoor, heritage, and editorial pre-wedding sessions across scenic locations in Davangere and Karnataka—crafted to tell your story before the wedding day.",
    imageUrl: SERVICE_COVER_IMAGES["pre-wedding-shoot"],
    features: [
      "Outdoor location shoots",
      "Couple storytelling portraits",
      "Candid & posed frames",
      "Outfit & styling guidance",
      "Curated high-resolution gallery",
    ],
    isActive: true,
    displayOrder: 9,
  },
];

async function runInitialDataCheck() {
  try {
    // 1. Ensure settings row exists and reflects updated hero headlines
    const existingSettings = await db.select().from(settings).limit(1);
    let samplesRemoved = false;

    if (existingSettings.length === 0) {
      await db.insert(settings).values({
        businessName: "Lakshmi Photography",
        phone: "9945940956",
        whatsapp: "919945940956",
        email: "kumararun6643@gmail.com",
        location: "Honda Circle, Davalpete, Davanagere, Karnataka",
        tagline: "Capturing Moments. Creating Memories.",
        heroHeadline: "Where Every Moment Becomes Forever",
        heroSubtitle:
          "Capturing the emotions, traditions and unforgettable stories behind every celebration.",
        aboutHeadline: "Every Frame Tells a Story.",
        aboutStory:
          "At Lakshmi Photography in Davangere, we believe every celebration holds fleeting glances, quiet blessings, and joyful embraces that deserve to be remembered with grace. With an artistic eye and a warm, unobtrusive presence, we transform your most meaningful family milestones into timeless visual heirlooms.",
        socialLinks: {
          instagram: "https://instagram.com",
          facebook: "https://facebook.com",
          youtube: "https://youtube.com",
        },
        samplesRemoved: false,
      });
    } else {
      samplesRemoved = Boolean(existingSettings[0].samplesRemoved);
      const settingsUpdates: Partial<typeof settings.$inferInsert> = {};
      if (existingSettings[0].heroHeadline === "Stories That Last Forever.") {
        settingsUpdates.heroHeadline = "Where Every Moment Becomes Forever";
        settingsUpdates.heroSubtitle =
          "Capturing the emotions, traditions and unforgettable stories behind every celebration.";
      }
      if (existingSettings[0].email === "varshvarsha507@gmail.com") {
        settingsUpdates.email = "kumararun6643@gmail.com";
      }
      if (existingSettings[0].location === "Davangere, Karnataka, India") {
        settingsUpdates.location =
          "Honda Circle, Davalpete, Davanagere, Karnataka";
      }
      if (Object.keys(settingsUpdates).length > 0) {
        await db
          .update(settings)
          .set({
            ...settingsUpdates,
            updatedAt: new Date(),
          })
          .where(eq(settings.id, existingSettings[0].id));
      }
    }

    // 2. Ensure all 8 core services exist and replace legacy local /images/* paths with Pexels covers
    const existingServices = await db.select().from(services);
    const existingBySlug = new Map(existingServices.map((s) => [s.slug, s]));

    const missingServices = DEFAULT_SERVICES.filter(
      (svc) => !existingBySlug.has(svc.slug)
    );
    if (missingServices.length > 0) {
      await db.insert(services).values(missingServices);
    }

    for (const svc of DEFAULT_SERVICES) {
      const current = existingBySlug.get(svc.slug);
      if (!current) continue;
      const hasLegacyLocal =
        current.imageUrl.startsWith("/images/") &&
        !current.imageUrl.startsWith("/images/custom/");
      const hasReplacedPexels =
        current.imageUrl.includes("pexels.com") &&
        !svc.imageUrl.includes("pexels.com");
      const hasPreviousEngagementPin =
        current.slug === "engagement" &&
        current.imageUrl === "/images/custom/pin-engagement-hands.jpg";

      if (hasLegacyLocal || hasReplacedPexels || hasPreviousEngagementPin) {
        await db
          .update(services)
          .set({
            imageUrl: svc.imageUrl,
            updatedAt: new Date(),
          })
          .where(eq(services.id, current.id));
      }
    }

    // 3. Seed or upgrade the sample gallery catalog when samples have not been removed
    // and no real studio uploads exist yet.
    const [{ value: realUploadsCount }] = await db
      .select({ value: count() })
      .from(gallery)
      .where(eq(gallery.isSample, false));

    if (!samplesRemoved && realUploadsCount === 0) {
      // Remove legacy local /images/* (non-custom) and replaced Pexels sample rows for customized categories
      await db
        .delete(gallery)
        .where(
          and(
            eq(gallery.isSample, true),
            or(
              and(
                like(gallery.imageUrl, "/images/%"),
                notLike(gallery.imageUrl, "/images/custom/%")
              ),
              and(
                inArray(gallery.category, [
                  "Wedding",
                  "Groom Portraits",
                  "Engagement",
                  "Haldi",
                  "Naming Ceremony",
                  "Housewarming",
                  "Birthday",
                ]),
                notLike(gallery.imageUrl, "/images/custom/%")
              ),
              and(
                eq(gallery.title, "Sacred Blessings"),
                eq(gallery.imageUrl, "/images/custom/pin-wedding-1.jpg")
              ),
              like(gallery.imageUrl, "%/34079355/%"),
              like(gallery.imageUrl, "%/12802259/%"),
              like(gallery.imageUrl, "%/34037223/%"),
              like(gallery.imageUrl, "%/30680185/%"),
              like(gallery.imageUrl, "%/39570847/%"),
              like(gallery.imageUrl, "%/38773208/%"),
              like(gallery.imageUrl, "%/31002035/%"),
              like(gallery.imageUrl, "%/5176916/%"),
              like(gallery.imageUrl, "%/10458642/%")
            )
          )
        );

      const existingRows = await db.select().from(gallery);
      const seenUrls = new Set<string>();
      const duplicateIds: number[] = [];

      for (const row of existingRows) {
        if (row.isSample && seenUrls.has(row.imageUrl)) {
          duplicateIds.push(row.id);
        } else {
          seenUrls.add(row.imageUrl);
        }
      }

      if (duplicateIds.length > 0) {
        await db.delete(gallery).where(inArray(gallery.id, duplicateIds));
      }

      const missing = SAMPLE_GALLERY_CATALOG.filter(
        (item) => !seenUrls.has(item.imageUrl)
      );

      if (missing.length > 0) {
        await db.insert(gallery).values(
          missing.map((item) => ({
            title: item.title,
            description: item.description,
            category: item.category,
            imageUrl: item.imageUrl,
            storagePath: "",
            aspectRatio: item.aspectRatio,
            isPublished: true,
            isSample: true,
            displayOrder: item.displayOrder,
          }))
        );
      }
    }

    seededInProcess = true;
  } catch (error) {
    console.error("Initial seed check error:", error);
  }
}

export async function ensureInitialData() {
  if (seededInProcess) return;
  if (!seedingPromise) {
    seedingPromise = runInitialDataCheck().finally(() => {
      seedingPromise = null;
    });
  }
  await seedingPromise;
}

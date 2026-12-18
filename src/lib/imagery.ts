export type SampleCategory =
  | "Wedding"
  | "Bride Portraits"
  | "Groom Portraits"
  | "Engagement"
  | "Haldi"
  | "Naming Ceremony"
  | "Housewarming"
  | "Birthday"
  | "Other Celebrations";

export interface SampleGallerySeed {
  title: string;
  description: string;
  category: SampleCategory;
  imageUrl: string;
  aspectRatio: "landscape" | "portrait";
  displayOrder: number;
}

export function pexelsUrl(photoId: number | string, width = 1400): string {
  return `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

export const CUSTOM_PIN_IMAGES = {
  weddingCouple: "/images/custom/pin-wedding-couple.jpg",
  weddingBlessings: "/images/custom/pin-wedding-1.jpg",
  weddingFamily: "/images/custom/pin-wedding-2.jpg",
  engagementHands: "/images/custom/pin-engagement-hands.jpg",
  engagementCouple: "/images/custom/pin-engagement-1.jpg",
  engagementRing: "/images/custom/pin-engagement-2.jpg",
  brideRed: "/images/custom/pin-bride-red.jpg",
  groomPortrait: "/images/custom/pin-groom.webp",
  namingCradle: "/images/custom/pin-naming-cradle.jpg",
  namingDecor: "/images/custom/pin-naming-decor.jpg",
  housewarmingWelcome: "/images/custom/pin-housewarming-1.png",
  housewarmingArch: "/images/custom/pin-housewarming-2.jpg",
  birthdayCake: "/images/custom/pin-birthday-1.jpg",
  birthdayFamily: "/images/custom/pin-birthday-2.jpg",
  floralMandap: "/images/custom/pin-floral-mandap.png",
  otherFunctions: "/images/custom/pin-other-functions.jpg",
  candidRitual: "/images/custom/pin-candid-1.jpg",
  candidCouple: "/images/custom/pin-candid-2.jpg",
  ornateStage: "/images/custom/pin-ornate.jpg",
  quietMoment: "/images/custom/pin-quiet-moment.jpg",
  friendsCelebration: "/images/custom/pin-artisan-details.jpg",
  photographerPortrait: "/images/custom/photographer-arunkumar.jpg",
  haldiJoy: "/images/custom/pin-haldi-1.jpg",
  haldiBride: "/images/custom/pin-haldi-2.jpg",
  haldiTub: "/images/custom/pin-haldi-3.jpg",
  blessings: "/images/custom/pin-blessings.jpg",
  preWeddingHeritage: "/images/custom/pin-prewedding-1.jpg",
  preWeddingWalk: "/images/custom/pin-prewedding-2.jpg",
  logoMark: "/images/custom/lakshmi-logo-mark.png",
  logoBanner: "/images/custom/lakshmi-logo-banner.png",
  thePhotographer: "/images/custom/pin-the-photographer.jpg",
} as const;

export const CUSTOM_PIN_VIDEOS = {
  weddingFilm1: "/videos/custom/pin-video-1.mp4",
  weddingFilm2:
    "/videos/new%20video/WhatsApp%20Video%202026-12-13%20at%208.51.56%20PM.mp4",
} as const;

export function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

export function getVideoPoster(url: string): string | undefined {
  if (url === CUSTOM_PIN_VIDEOS.weddingFilm1) {
    return "/images/custom/pin-video-1-poster.jpg";
  }
  if (url === CUSTOM_PIN_VIDEOS.weddingFilm2) {
    return "/images/custom/pin-video-2-poster.jpg";
  }
  return undefined;
}

/**
 * Single source of truth for all temporary sample photographs (95 Pexels-licensed
 * photographs, free for commercial use, no attribution required).
 * Seeded into the gallery table with `isSample = true` so the studio owner can
 * remove them in one click from Dashboard -> Gallery -> Remove samples.
 */
export const SAMPLE_GALLERY_CATALOG: SampleGallerySeed[] = [
  // Wedding (4)
  {
    title: "Sacred Blessings",
    description: "Bride and groom bowing to receive elders' Aashirvaad blessings during the wedding ceremony.",
    category: "Wedding",
    imageUrl: CUSTOM_PIN_IMAGES.blessings,
    aspectRatio: "landscape",
    displayOrder: 1,
  },
  {
    title: "Family Wedding Portrait",
    description: "Joyful family wedding portrait framed beneath golden floral arches.",
    category: "Wedding",
    imageUrl: CUSTOM_PIN_IMAGES.weddingFamily,
    aspectRatio: "landscape",
    displayOrder: 2,
  },
  {
    title: "Sacred Garlands & Petals",
    description: "Bride and groom sharing joyful smiles beneath falling petals and red garlands.",
    category: "Wedding",
    imageUrl: CUSTOM_PIN_IMAGES.weddingCouple,
    aspectRatio: "portrait",
    displayOrder: 3,
  },
  {
    title: "South Indian Wedding Bliss",
    description: "South Indian bride and groom surrounded by smiling elders and lotus garlands.",
    category: "Wedding",
    imageUrl: CUSTOM_PIN_IMAGES.weddingBlessings,
    aspectRatio: "portrait",
    displayOrder: 4,
  },

  // Bride Portraits (12)
  {
    title: "The Bride in Red",
    description: "Portrait in red and gold beneath an embroidered bridal veil.",
    category: "Bride Portraits",
    imageUrl: CUSTOM_PIN_IMAGES.brideRed,
    aspectRatio: "portrait",
    displayOrder: 21,
  },
  {
    title: "Quiet Moment",
    description: "A quiet, unposed moment by the water in traditional attire.",
    category: "Bride Portraits",
    imageUrl: CUSTOM_PIN_IMAGES.quietMoment,
    aspectRatio: "portrait",
    displayOrder: 22,
  },
  {
    title: "Embroidered",
    description: "Close-up of jewellery and sari detail.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(12992077),
    aspectRatio: "portrait",
    displayOrder: 23,
  },
  {
    title: "Henna & Gold",
    description: "Bride with intricate henna and jewellery.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(33023960),
    aspectRatio: "portrait",
    displayOrder: 24,
  },
  {
    title: "Her Smile",
    description: "Bride smiling in traditional red.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(17901720),
    aspectRatio: "portrait",
    displayOrder: 25,
  },
  {
    title: "Adorned",
    description: "Close portrait in vibrant attire.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(18556213),
    aspectRatio: "portrait",
    displayOrder: 26,
  },
  {
    title: "Golden Necklace",
    description: "Elegant portrait against florals.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(15623001),
    aspectRatio: "portrait",
    displayOrder: 27,
  },
  {
    title: "Maang Tikka",
    description: "Bride in sari with traditional tikka.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(10429558),
    aspectRatio: "portrait",
    displayOrder: 28,
  },
  {
    title: "Red & Gold",
    description: "Smiling bride in wedding attire.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(16468874),
    aspectRatio: "portrait",
    displayOrder: 29,
  },
  {
    title: "Wedding Day",
    description: "Bride portrait on the wedding morning.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(15026766),
    aspectRatio: "portrait",
    displayOrder: 30,
  },
  {
    title: "Maharashtrian Bride",
    description: "Traditional jewellery and henna.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(38961898),
    aspectRatio: "portrait",
    displayOrder: 31,
  },
  {
    title: "Intricate Detail",
    description: "Red attire, jewellery and henna.",
    category: "Bride Portraits",
    imageUrl: pexelsUrl(36102587),
    aspectRatio: "portrait",
    displayOrder: 32,
  },

  // Groom Portraits (1)
  {
    title: "The Groom",
    description: "Groom dressed in ivory embroidered sherwani and pearl necklace with family.",
    category: "Groom Portraits",
    imageUrl: CUSTOM_PIN_IMAGES.groomPortrait,
    aspectRatio: "portrait",
    displayOrder: 33,
  },

  // Engagement (3)
  {
    title: "Hands in Gathbandhan",
    description: "Engagement hands adorned with mehndi, bangles, and jasmine garlands.",
    category: "Engagement",
    imageUrl: CUSTOM_PIN_IMAGES.engagementHands,
    aspectRatio: "portrait",
    displayOrder: 42,
  },
  {
    title: "The Engagement Promise",
    description: "Couple holding hands showing mehndi and engagement rings in soft light.",
    category: "Engagement",
    imageUrl: CUSTOM_PIN_IMAGES.engagementCouple,
    aspectRatio: "portrait",
    displayOrder: 43,
  },
  {
    title: "The Ring Exchange",
    description: "Close-up of the ring exchange surrounded by mehndi and garlands.",
    category: "Engagement",
    imageUrl: CUSTOM_PIN_IMAGES.engagementRing,
    aspectRatio: "portrait",
    displayOrder: 44,
  },
  {
    title: "Heritage Pre-Wedding",
    description: "Pre-wedding couple twirling in traditional attire beside ancient stone temple architecture.",
    category: "Engagement",
    imageUrl: CUSTOM_PIN_IMAGES.preWeddingHeritage,
    aspectRatio: "portrait",
    displayOrder: 45,
  },
  {
    title: "Veranda Stroll",
    description: "Pre-wedding portrait walking together along a heritage courtyard veranda.",
    category: "Engagement",
    imageUrl: CUSTOM_PIN_IMAGES.preWeddingWalk,
    aspectRatio: "portrait",
    displayOrder: 46,
  },

  // Haldi (3)
  {
    title: "Turmeric & Laughter",
    description: "Vibrant haldi celebration with couple, family, and falling marigold petals.",
    category: "Haldi",
    imageUrl: CUSTOM_PIN_IMAGES.haldiJoy,
    aspectRatio: "portrait",
    displayOrder: 50,
  },
  {
    title: "Golden Haldi Bride",
    description: "Smiling bride adorned in floral jewellery showered with marigold petals.",
    category: "Haldi",
    imageUrl: CUSTOM_PIN_IMAGES.haldiBride,
    aspectRatio: "portrait",
    displayOrder: 51,
  },
  {
    title: "Lotus Tub Haldi",
    description: "Festive haldi ceremony surrounded by yellow blooms and joyful friends.",
    category: "Haldi",
    imageUrl: CUSTOM_PIN_IMAGES.haldiTub,
    aspectRatio: "portrait",
    displayOrder: 52,
  },
  {
    title: "Ornate Floral Stage",
    description: "White rose arch, woven lanterns, and candlelight reception backdrop.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.ornateStage,
    aspectRatio: "portrait",
    displayOrder: 58,
  },

  // Naming Ceremony (2)
  {
    title: "The Naming",
    description:
      "Parents blessing the baby beneath a South Indian floral mandap and brass lamps.",
    category: "Naming Ceremony",
    imageUrl: CUSTOM_PIN_IMAGES.namingDecor,
    aspectRatio: "portrait",
    displayOrder: 59,
  },
  {
    title: "Cradle Ceremony",
    description:
      "Baby dressed in traditional silk resting inside the decorated cradle.",
    category: "Naming Ceremony",
    imageUrl: CUSTOM_PIN_IMAGES.namingCradle,
    aspectRatio: "landscape",
    displayOrder: 60,
  },

  // Housewarming (2)
  {
    title: "Floral Welcome & Kalash",
    description: "Traditional housewarming welcome board, brass kalash, and marigold garlands.",
    category: "Housewarming",
    imageUrl: CUSTOM_PIN_IMAGES.housewarmingWelcome,
    aspectRatio: "portrait",
    displayOrder: 67,
  },
  {
    title: "Griha Pravesh Floral Arch",
    description: "New home entrance adorned with mango leaves, jasmine, and fresh blossoms.",
    category: "Housewarming",
    imageUrl: CUSTOM_PIN_IMAGES.housewarmingArch,
    aspectRatio: "portrait",
    displayOrder: 68,
  },

  // Birthday (2)
  {
    title: "Birthday Candles & Cake",
    description: "Warm candlelight over a celebration cake and floral arrangement.",
    category: "Birthday",
    imageUrl: CUSTOM_PIN_IMAGES.birthdayCake,
    aspectRatio: "portrait",
    displayOrder: 73,
  },
  {
    title: "First Birthday Celebration",
    description: "Parents and baby celebrating together with cake and festive balloons.",
    category: "Birthday",
    imageUrl: CUSTOM_PIN_IMAGES.birthdayFamily,
    aspectRatio: "portrait",
    displayOrder: 74,
  },

  // Other Celebrations
  {
    title: "Floral Mandap",
    description: "Luxury indoor floral mandap with hanging jasmine garlands and brass lamps.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.floralMandap,
    aspectRatio: "landscape",
    displayOrder: 81,
  },
  {
    title: "Celebration Dance",
    description: "Guests dancing joyfully beneath marigold garlands and crystal chandeliers.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.otherFunctions,
    aspectRatio: "landscape",
    displayOrder: 82,
  },
  {
    title: "Seaside Mandap",
    description: "Floral arrangements by the sea.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(39797467),
    aspectRatio: "landscape",
    displayOrder: 82,
  },
  {
    title: "Mandap Detail",
    description: "Decorated mandap, elegant backdrop.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(39797463),
    aspectRatio: "portrait",
    displayOrder: 83,
  },
  {
    title: "Marigold Stage",
    description: "Stage with marigolds and lanterns.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(39820649),
    aspectRatio: "landscape",
    displayOrder: 84,
  },
  {
    title: "Stage & Garlands",
    description: "Function decoration before guests arrive.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(14395559),
    aspectRatio: "landscape",
    displayOrder: 85,
  },
  {
    title: "Reception Hall",
    description: "Interior detail of a reception venue.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(12432503),
    aspectRatio: "landscape",
    displayOrder: 86,
  },
  {
    title: "Marigold Close-up",
    description: "Garland detail in warm light.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(12718218),
    aspectRatio: "portrait",
    displayOrder: 87,
  },
  {
    title: "Our Team",
    description: "Photographers at work during an event.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(17547736),
    aspectRatio: "landscape",
    displayOrder: 88,
  },
  {
    title: "Behind the Lens",
    description: "Coverage in progress outdoors.",
    category: "Other Celebrations",
    imageUrl: pexelsUrl(33714934),
    aspectRatio: "portrait",
    displayOrder: 89,
  },
  {
    title: "Candid Coverage",
    description: "Traditional ceremony candid surrounded by family blessings and rose petals.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.candidRitual,
    aspectRatio: "landscape",
    displayOrder: 90,
  },
  {
    title: "Candid Couple Moment",
    description: "Spontaneous wedding laughter captured in natural celebration warmth.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.candidCouple,
    aspectRatio: "portrait",
    displayOrder: 91,
  },
  {
    title: "The Photographer",
    description: "Working behind the lens with studio lighting and precision focus.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.thePhotographer,
    aspectRatio: "portrait",
    displayOrder: 92,
  },
  {
    title: "Joyful Friends",
    description: "Bride, groom, and friends celebrating together in festive wedding attire.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_IMAGES.friendsCelebration,
    aspectRatio: "portrait",
    displayOrder: 93,
  },
  {
    title: "Wedding Film Reel I",
    description: "Cinematic wedding highlight film with warm editorial grading.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_VIDEOS.weddingFilm1,
    aspectRatio: "portrait",
    displayOrder: 94,
  },
  {
    title: "Wedding Film Reel II",
    description: "Joyful celebration and dance highlight captured in motion.",
    category: "Other Celebrations",
    imageUrl: CUSTOM_PIN_VIDEOS.weddingFilm2,
    aspectRatio: "portrait",
    displayOrder: 95,
  },
];

/**
 * Service cover photographs (8) keyed by service slug.
 */
export const SERVICE_COVER_IMAGES = {
  "wedding-full-package": CUSTOM_PIN_IMAGES.weddingBlessings,
  engagement: CUSTOM_PIN_IMAGES.engagementCouple,
  "naming-ceremony": CUSTOM_PIN_IMAGES.namingDecor,
  "house-opening-ceremony": CUSTOM_PIN_IMAGES.housewarmingWelcome,
  "birthday-functions": CUSTOM_PIN_IMAGES.birthdayFamily,
  "all-types-of-functions": CUSTOM_PIN_IMAGES.otherFunctions,
  "candid-photography": CUSTOM_PIN_IMAGES.candidCouple,
  "wedding-videography": CUSTOM_PIN_VIDEOS.weddingFilm2,
  "pre-wedding-shoot": CUSTOM_PIN_IMAGES.preWeddingHeritage,
} as const;

/**
 * Secondary floating accent photographs used alongside each service cover on the homepage.
 */
export const SERVICE_ACCENT_IMAGES: Record<string, string> = {
  "wedding-full-package": CUSTOM_PIN_IMAGES.weddingFamily,
  engagement: CUSTOM_PIN_IMAGES.engagementRing,
  "naming-ceremony": CUSTOM_PIN_IMAGES.namingCradle,
  "house-opening-ceremony": CUSTOM_PIN_IMAGES.housewarmingArch,
  "birthday-functions": CUSTOM_PIN_IMAGES.birthdayCake,
  "all-types-of-functions": CUSTOM_PIN_IMAGES.floralMandap,
  "candid-photography": CUSTOM_PIN_IMAGES.candidRitual,
  "wedding-videography": CUSTOM_PIN_VIDEOS.weddingFilm2,
  "pre-wedding-shoot": CUSTOM_PIN_IMAGES.preWeddingWalk,
};

/**
 * Curated editorial image placements across Hero, Intro, About, Booking, Contact, and Open Graph.
 */
export const EDITORIAL_IMAGERY = {
  // Open Graph metadata
  openGraph: CUSTOM_PIN_IMAGES.weddingFamily,

  // Full-bleed Hero backdrop + 3 floating hero frames
  heroBackdrop: CUSTOM_PIN_IMAGES.weddingBlessings,
  heroFrameBride: CUSTOM_PIN_IMAGES.brideRed,
  heroFrameWedding: CUSTOM_PIN_IMAGES.weddingCouple,
  heroFrameEngagement: CUSTOM_PIN_IMAGES.engagementHands,

  // Intro 5-photo floating collage
  introCenterBride: CUSTOM_PIN_IMAGES.candidCouple,
  introTopLeftCouple: CUSTOM_PIN_IMAGES.weddingFamily,
  introTopRightCouple: CUSTOM_PIN_IMAGES.haldiBride,
  introBottomLeftRitual: CUSTOM_PIN_IMAGES.candidRitual,
  introBottomRightDetail: CUSTOM_PIN_IMAGES.friendsCelebration,

  // Homepage AboutStorySection (4 overlapping frames)
  aboutHomeCenter: CUSTOM_PIN_IMAGES.thePhotographer,
  aboutHomeTopLeft: CUSTOM_PIN_IMAGES.weddingFamily,
  aboutHomeTopRight: pexelsUrl(10429558), // Maang Tikka
  aboutHomeBottomLeft: CUSTOM_PIN_IMAGES.otherFunctions,

  // /about page (4 overlapping frames)
  aboutPageCenter: pexelsUrl(33714934), // Behind the Lens
  aboutPageTopLeft: CUSTOM_PIN_IMAGES.weddingFamily,
  aboutPageTopRight: pexelsUrl(33023960), // Henna & Gold
  aboutPageBottomRight: CUSTOM_PIN_IMAGES.floralMandap,

  // Booking section & /contact backdrop
  bookingBackdrop: CUSTOM_PIN_IMAGES.weddingBlessings,
  bookingAccentLeft: CUSTOM_PIN_IMAGES.engagementRing,
  bookingAccentRight: CUSTOM_PIN_IMAGES.ornateStage,
  contactBackdrop: CUSTOM_PIN_IMAGES.weddingBlessings,
} as const;

/**
 * Round-robin interleaves photos across categories so curated showcases
 * (homepage exhibition wall, 3D salon, highlights) display balanced variety
 * across weddings, portraits, haldi, engagement, and family ceremonies.
 */
export function interleaveGalleryByCategory<T extends { category: string }>(
  items: T[]
): T[] {
  if (items.length <= 1) return items;
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const list = buckets.get(item.category);
    if (list) list.push(item);
    else buckets.set(item.category, [item]);
  }
  const queues = Array.from(buckets.values());
  const result: T[] = [];
  let index = 0;
  while (result.length < items.length) {
    let added = false;
    for (const q of queues) {
      if (index < q.length) {
        result.push(q[index]);
        added = true;
      }
    }
    if (!added) break;
    index += 1;
  }
  return result;
}


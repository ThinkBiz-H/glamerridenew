// ---------------------------------------------------------------------------
// UI-facing shapes, mapped from the backend's raw response shapes
// (src/types/api.ts) so components never touch backend field-naming
// quirks (cat_id, childcat_id, product_price-as-string, etc.) directly.
// ---------------------------------------------------------------------------
import type { HomeCategory, HomeSubcatItem, ServiceListItem } from "@/types/api";

export type UiCategory = {
  id: string; // backend cat_id — used as the `/services/$category` route param
  name: string;
  blurb: string;
  icon: string;
  accent: string;
  image: string;
};

export type UiService = {
  id: string;
  name: string;
  categoryId: string;
  image: string;
  price: number;
  strikePrice?: number | undefined;
  itemCount?: number | undefined;
  duration?: number | undefined;
  rating?: number | undefined;
  description?: string | undefined;
  includes?: string[] | undefined;
};

const ICONS = [
  "Sparkles",
  "Scissors",
  "Flower2",
  "Brush",
  "Hand",
  "Droplets",
  "Feather",
  "Footprints",
  "Crown",
  "Sun",
  "Waves",
  "Gift",
];
const ACCENTS = [
  "oklch(0.94 0.03 20)",
  "oklch(0.94 0.03 60)",
  "oklch(0.94 0.03 150)",
  "oklch(0.94 0.03 330)",
  "oklch(0.94 0.03 200)",
  "oklch(0.94 0.03 90)",
  "oklch(0.94 0.03 300)",
  "oklch(0.94 0.03 15)",
  "oklch(0.94 0.03 250)",
  "oklch(0.94 0.03 40)",
  "oklch(0.94 0.03 120)",
  "oklch(0.94 0.03 180)",
];

function hashIndex(id: string, mod: number) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}

/** Maps a raw home-data category into the shape the UI already renders. */
export function toUiCategory(raw: HomeCategory): UiCategory {
  return {
    id: String(raw.cat_id),
    name: raw.title,
    blurb: "",
    icon: ICONS[hashIndex(String(raw.cat_id), ICONS.length)],
    accent: ACCENTS[hashIndex(String(raw.cat_id), ACCENTS.length)],
    image: raw.img,
  };
}
/** Maps a raw subcategory-section item (packages/services under a category) into UI shape. */
export function toUiServiceFromSubcatItem(raw: HomeSubcatItem, categoryId: string): UiService {
  return {
    id: String(raw.subcat_id),

    // Route isi se chalegi
    categoryId: String(raw.subcat_id),

    name: raw.title,
    image: raw.img,
    price: 0,
    itemCount: 0,
  };
}

/** Maps a raw pcapi/get_service_by_name.php list item (or get_service_detail.php) into UI shape. */
export function toUiServiceFromListItem(
  raw: ServiceListItem,
  categoryId: string
): UiService {
  const price = Number(raw.price || 0);
  const discount = Number((raw as any).discount || 0);

  let strikePrice: number | undefined = undefined;

  if (discount > 0) {
    strikePrice = Math.round(price / (1 - discount / 100));
  }

  return {
    id: String(raw.id),

    // current category
    categoryId: String(raw.sid ?? categoryId),

    name: raw.title,

    image: raw.img,

    // current price
    price,

    // original price
    strikePrice,

    // backend => "90 min"
    duration: raw.ttken
      ? parseInt(String(raw.ttken).replace(/[^\d]/g, ""))
      : undefined,

    // backend doesn't return rating
    rating: 4.8,

    description: (raw as any).sdesc || "",

    includes:
      (raw as any).sdesc
        ?.split(/\r?\n/)
        .map((x: string) => x.trim())
        .filter(Boolean) || [],
  };
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// ---------------------------------------------------------------------------
// Site content with NO backend equivalent in OLD (confirmed absent — see
// migration notes). These are editorial/marketing copy and a checkout-flow
// "pick your expert" step, not product catalog data, so they stay as
// maintained content rather than being wired to a non-existent API.
// ---------------------------------------------------------------------------

export const experts = [
  {
    id: "e1",
    name: "Aanya Kapoor",
    role: "Senior Hair Artist",
    rating: 4.9,
    jobs: 1820,
    years: 9,
    skills: ["Hair", "Keratin", "Colour"],
    initials: "AK",
  },
  {
    id: "e2",
    name: "Meher Sethi",
    role: "Skin Therapist",
    rating: 4.9,
    jobs: 2140,
    years: 7,
    skills: ["Facial", "Skin Care"],
    initials: "MS",
  },
  {
    id: "e3",
    name: "Ritika Bansal",
    role: "Bridal Makeup Artist",
    rating: 5.0,
    jobs: 640,
    years: 11,
    skills: ["Bridal", "Makeup"],
    initials: "RB",
  },
  {
    id: "e4",
    name: "Naina Verma",
    role: "Spa & Massage Therapist",
    rating: 4.8,
    jobs: 1560,
    years: 6,
    skills: ["Massage", "Spa"],
    initials: "NV",
  },
  {
    id: "e5",
    name: "Sara Iyer",
    role: "Nail Artist",
    rating: 4.9,
    jobs: 1210,
    years: 5,
    skills: ["Manicure", "Pedicure"],
    initials: "SI",
  },
  {
    id: "e6",
    name: "Divya Rao",
    role: "Grooming Specialist",
    rating: 4.8,
    jobs: 1980,
    years: 8,
    skills: ["Waxing", "Threading"],
    initials: "DR",
  },
];

export const reviews = [
  {
    id: "r1",
    name: "Ishita M.",
    city: "Bengaluru",
    rating: 5,
    text: "The therapist arrived early, set up a full spa corner in my bedroom and left the place spotless. Genuinely better than my salon.",
  },
  {
    id: "r2",
    name: "Prerna S.",
    city: "Mumbai",
    rating: 5,
    text: "Booked bridal trial at 11pm for the next morning. The artist understood my brief instantly — my mehendi look was unreal.",
  },
  {
    id: "r3",
    name: "Kavya R.",
    city: "Delhi NCR",
    rating: 5,
    text: "Hydra facial at home is the best money I spend each month. Transparent pricing, no upselling, ever.",
  },
  {
    id: "r4",
    name: "Tanya D.",
    city: "Pune",
    rating: 4,
    text: "Loved the gel manicure. Rescheduling was one tap and no fee, which nobody else does.",
  },
  {
    id: "r5",
    name: "Neha G.",
    city: "Hyderabad",
    rating: 5,
    text: "Deep tissue massage after a brutal work week. Certified therapist, professional throughout.",
  },
];

// Coupons: OLD's backend has NO coupon-validation endpoint either (confirmed
// absent) — this is a shared gap, not something invented for NEW. Kept as
// client-side-checked promo codes until a real endpoint exists; the
// discount is clearly re-validated server-side never, so keep amounts
// modest and treat as promotional only.
export const offers = [
  {
    code: "GLAM20",
    title: "20% off your first ritual",
    detail: "Up to ₹400 off on any service. New members only.",
    discount: 0.2,
    cap: 400,
  },
  {
    code: "WEEKDAY15",
    title: "15% off Mon–Thu slots",
    detail: "Book any weekday appointment and save instantly.",
    discount: 0.15,
    cap: 300,
  },
  {
    code: "GLOW500",
    title: "₹500 off packages above ₹4,999",
    detail: "Applies to all curated packages.",
    discount: 0.1,
    cap: 500,
  },
];

export const faqs = [
  {
    q: "How quickly can a professional reach me?",
    a: "In most metros we can have a vetted professional at your door in as little as 60 minutes. You can also schedule up to 30 days ahead.",
  },
  {
    q: "Are products included in the price?",
    a: "Yes. Every price shown includes premium, single-use products, complete setup and cleanup. There are no surprise add-ons at your door.",
  },
  {
    q: "How are professionals selected?",
    a: "Every expert passes a background check, an in-person skill audit and a hygiene certification, and must maintain a 4.7+ rating to stay on the platform.",
  },
  {
    q: "Can I reschedule or cancel?",
    a: "Reschedule free up to 2 hours before your slot from your dashboard. Cancellations before that window are refunded to your GlamRide wallet instantly.",
  },
  {
    q: "Do you offer memberships?",
    a: "GlamRide Club gives you 15% off every booking, priority slots and a free monthly cleanup for ₹1,499 a year.",
  },
  {
    q: "Is my payment secure?",
    a: "Payments are processed over encrypted channels and you can also choose to pay after the service is completed.",
  },
];

// Client-safe constants. Never import server-only modules here.
export const BRAND = {
  name: "Bestie",
  legalName: "Bestie Boutique",
  tagline: "Everyday elegance for every woman",
  city: "Coimbatore",
  phone: "090433 03022",
  phoneE164: "+919043303022",
  whatsapp: "919043303022",
  email: "bestiecbe@gmail.com",
  instagram: "https://www.instagram.com/bestie_cbe",
  instagramHandle: "@bestie_cbe",
  mapsUrl: "https://maps.app.goo.gl/4tMB5ELWqg9R5dyn9",
  address: "7, Thiruvenkatasamy Rd W, R.S. Puram, Coimbatore, Tamil Nadu 641002",
  hours: "", // e.g. "Mon–Sat, 10 AM – 8 PM" — shown on Contact & policy pages when filled
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://thebestie.store",
} as const;

export const HOME_STATE = "Tamil Nadu";

// Prepaid only — no Cash on Delivery. All orders are paid online via Razorpay.
// Shipping rules — update here only; every page, the checkout and the server read from these.
export const SHIPPING = {
  homeState: 0, // Tamil Nadu
  otherStates: 60, // Rest of India
  freeAbove: 2499, // Orders above this ship free everywhere
} as const;

// Policy terms — every policy page, product page, checkout and email reads from these.
export const POLICY = {
  lastUpdated: "16 December 2026",
  dispatchDays: "1–3 working days",
  deliveryHomeState: "2–4 working days",
  deliveryOther: "4–8 working days",
  exchangeDays: 3, // size exchange request window after delivery
  damageHours: 48, // report damaged / wrong item with unboxing video
  refundDays: "5–7 working days", // to original payment method
  returnShippingNote: "We cover reverse pickup for damaged or wrong items; for size exchanges the customer ships the item back.",
  jurisdiction: "Coimbatore, Tamil Nadu",
} as const;

export const PAYMENT_NOTE = "100% secure prepaid checkout — UPI, cards, net banking & wallets via Razorpay. Cash on Delivery is not available.";

// Tiered "Bestie Offer" — discount % by total item count
export const OFFER_TIERS = [
  { minQty: 3, percent: 15 },
  { minQty: 2, percent: 10 },
  { minQty: 1, percent: 0 },
] as const;
export const OFFER_NAME = "Bestie Offer";

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "Free Size"] as const;

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
] as const;

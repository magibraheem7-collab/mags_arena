// Central business configuration for MAG Sports Arena.

export const SITE = {
  name: "MAG Sports Arena",
  tagline: "Best Outdoor Sports Arena in Hyderabad",
  description:
    "Premier outdoor sports facility in Hyderabad. Book lush green turf for cricket and football, day or night, with hourly slots.",
  url: process.env.NEXTAUTH_URL || "https://magsportsarena.in",
  phone: "081420 00893",
  phoneRaw: "+918142000893",
  email: "magsportsarena.booking@gmail.com",
  address:
    "6B, Golden Heights Colony Rd, Happy Homes Colony, Janachaitanya colony, Upperpally, Hyderabad, Telangana 500048",
  hours: "Open 24 hours",
  rating: 4.5,
  reviewCount: 288,
  mapsUrl: "https://maps.google.com/?q=MAG+Sports+Arena+Hyderabad",
  reviewsUrl:
    "https://www.google.com/search?q=MAG+Sports+Arena+Reviews",
} as const;

// How many bookings a single hourly slot can hold (number of grounds available).
export const SLOT_CAPACITY = 2;

// Operating window for bookable hourly slots (24h). Arena is open 24h; we expose
// morning/evening/night windows. Each entry is the slot's start hour.
export type SlotPeriod = "Morning" | "Afternoon" | "Evening" | "Night";

export interface SlotDef {
  start: string; // "06:00"
  end: string; // "07:00"
  period: SlotPeriod;
}

function hh(n: number) {
  return `${String(n % 24).padStart(2, "0")}:00`;
}

function periodFor(hour: number): SlotPeriod {
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 20) return "Evening";
  return "Night";
}

// Generate all 24 hourly slots.
export const ALL_SLOTS: SlotDef[] = Array.from({ length: 24 }, (_, h) => ({
  start: hh(h),
  end: hh(h + 1),
  period: periodFor(h),
}));

export const PERIOD_ORDER: SlotPeriod[] = [
  "Morning",
  "Afternoon",
  "Evening",
  "Night",
];

import { prisma } from "@/lib/prisma";
import { ALL_SLOTS, SLOT_CAPACITY, type SlotDef } from "@/lib/config";
import { parseDateKey } from "@/lib/utils";

export interface SlotAvailability extends SlotDef {
  capacity: number;
  booked: number;
  left: number;
  isPast: boolean;
}

/**
 * Compute availability for every hourly slot on a given date (YYYY-MM-DD).
 * "left" = capacity - confirmed/pending bookings. Past slots are marked.
 */
export async function getDayAvailability(
  dateKey: string
): Promise<SlotAvailability[]> {
  const date = parseDateKey(dateKey);

  const bookings = await prisma.booking.groupBy({
    by: ["startTime"],
    where: {
      date,
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    _count: { _all: true },
  });

  const bookedMap = new Map<string, number>();
  for (const b of bookings) bookedMap.set(b.startTime, b._count._all);

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  return ALL_SLOTS.map((slot) => {
    const booked = bookedMap.get(slot.start) ?? 0;
    const left = Math.max(0, SLOT_CAPACITY - booked);
    let isPast = date < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (isToday) {
      const slotHour = parseInt(slot.start.slice(0, 2), 10);
      if (slotHour <= now.getHours()) isPast = true;
    }
    return { ...slot, capacity: SLOT_CAPACITY, booked, left, isPast };
  });
}

/** Re-check a single slot has room before confirming a booking. */
export async function slotHasRoom(dateKey: string, startTime: string) {
  const date = parseDateKey(dateKey);
  const count = await prisma.booking.count({
    where: { date, startTime, status: { in: ["PENDING", "CONFIRMED"] } },
  });
  return count < SLOT_CAPACITY;
}

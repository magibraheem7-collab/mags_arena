import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { adminBookingSchema } from "@/lib/validation";
import { slotHasRoom } from "@/lib/slots";
import { ALL_SLOTS } from "@/lib/config";
import { parseDateKey } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();
  const date = searchParams.get("date"); // exact day YYYY-MM-DD
  const month = searchParams.get("month"); // YYYY-MM

  let dateFilter: any = undefined;
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    dateFilter = parseDateKey(date);
  } else if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split("-").map(Number);
    dateFilter = { gte: new Date(y, m - 1, 1), lt: new Date(y, m, 1) };
  }

  const bookings = await prisma.booking.findMany({
    where: {
      ...(status && status !== "ALL" ? { status: status as any } : {}),
      ...(dateFilter ? { date: dateFilter } : {}),
      ...(q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    include: { service: true },
    orderBy: month || date ? { startTime: "asc" } : { createdAt: "desc" },
    take: 1000,
  });

  return NextResponse.json({ bookings });
}

// Create a booking manually (e.g. walk-in / phone booking). No payment.
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const json = await req.json();
  const parsed = adminBookingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
  });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const slotDef = ALL_SLOTS.find((s) => s.start === data.startTime);
  if (!slotDef) {
    return NextResponse.json({ error: "Invalid time slot" }, { status: 400 });
  }

  // Only enforce capacity for non-cancelled bookings.
  if (data.status !== "CANCELLED") {
    const hasRoom = await slotHasRoom(data.date, data.startTime);
    if (!hasRoom) {
      return NextResponse.json(
        { error: "That slot is already full." },
        { status: 409 }
      );
    }
  }

  const booking = await prisma.booking.create({
    data: {
      serviceId: service.id,
      date: parseDateKey(data.date),
      startTime: slotDef.start,
      endTime: slotDef.end,
      firstName: data.firstName,
      lastName: data.lastName || "",
      email: (data.email || "").toLowerCase().trim(),
      phone: data.phone || "",
      note: data.note || null,
      amount: service.price,
      status: data.status,
    },
    include: { service: true },
  });

  return NextResponse.json({ booking });
}

// Update a booking's status (confirm / cancel manually).
export async function PATCH(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id, status } = await req.json();
  if (!id || !["PENDING", "CONFIRMED", "CANCELLED"].includes(status)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const updated = await prisma.booking.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json({ booking: updated });
}

// Permanently remove a booking (frees the slot).
export async function DELETE(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.booking.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

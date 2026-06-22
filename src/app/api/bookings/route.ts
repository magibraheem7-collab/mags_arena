import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { bookingDetailsSchema } from "@/lib/validation";
import { slotHasRoom } from "@/lib/slots";
import { parseDateKey } from "@/lib/utils";
import { getRazorpay, isRazorpayConfigured } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

// List the signed-in user's bookings.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { service: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}

/**
 * Create a booking + payment order.
 * - With Razorpay configured: creates a PENDING booking (holds the slot) and a
 *   Razorpay order; the client opens checkout and then calls /api/razorpay/verify.
 * - Without Razorpay keys: confirms the booking immediately (test/dev mode).
 */
export async function POST(req: Request) {
  try {
    const session = await auth();
    const json = await req.json();
    const parsed = bookingDetailsSchema.safeParse(json);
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
    if (!service || !service.active) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    const date = parseDateKey(data.date);
    if (date < new Date(new Date().toDateString())) {
      return NextResponse.json(
        { error: "Cannot book a past date" },
        { status: 400 }
      );
    }

    const hasRoom = await slotHasRoom(data.date, data.startTime);
    if (!hasRoom) {
      return NextResponse.json(
        { error: "Sorry, this slot was just filled. Please pick another." },
        { status: 409 }
      );
    }

    const amount = service.price;

    const booking = await prisma.booking.create({
      data: {
        serviceId: service.id,
        userId: session?.user?.id ?? null,
        date,
        startTime: data.startTime,
        endTime: data.endTime,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase().trim(),
        phone: data.phone,
        note: data.note || null,
        amount,
        status: isRazorpayConfigured ? "PENDING" : "CONFIRMED",
      },
    });

    if (!isRazorpayConfigured) {
      // Dev/test fallback — no online payment configured.
      return NextResponse.json({
        mode: "free",
        bookingId: booking.id,
        amount,
      });
    }

    const rzp = getRazorpay()!;
    const order = await rzp.orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      receipt: booking.id,
      notes: {
        bookingId: booking.id,
        service: service.name,
        slot: `${data.date} ${data.startTime}-${data.endTime}`,
      },
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { razorpayOrderId: order.id },
    });

    return NextResponse.json({
      mode: "razorpay",
      bookingId: booking.id,
      orderId: order.id,
      amount,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      service: service.name,
      customer: {
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        phone: data.phone,
      },
    });
  } catch (e) {
    console.error("create booking error", e);
    return NextResponse.json(
      { error: "Could not create booking. Please try again." },
      { status: 500 }
    );
  }
}

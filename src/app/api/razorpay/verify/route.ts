import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaymentSignature } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { bookingId, orderId, paymentId, signature } = await req.json();

    if (!bookingId || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    const ok = verifyPaymentSignature({ orderId, paymentId, signature });
    if (!ok) {
      // Mark the booking cancelled to free the slot.
      await prisma.booking.updateMany({
        where: { id: bookingId, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });
    if (!booking || booking.razorpayOrderId !== orderId) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED", razorpayPaymentId: paymentId },
    });

    return NextResponse.json({ ok: true, bookingId });
  } catch (e) {
    console.error("verify error", e);
    return NextResponse.json(
      { error: "Verification error. If charged, contact support." },
      { status: 500 }
    );
  }
}

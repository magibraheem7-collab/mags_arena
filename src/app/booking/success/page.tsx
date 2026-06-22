import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, CalendarDays, Clock, IndianRupee, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateLong, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { id?: string };
}) {
  const id = searchParams.id;
  if (!id) notFound();

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { service: true },
  });
  if (!booking) notFound();

  return (
    <div className="stadium-bg min-h-[80vh]">
      <div className="container-page flex items-center justify-center py-20">
        <div className="card w-full max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand/20">
            <CheckCircle2 className="h-12 w-12 text-brand-600" />
          </div>
          <h1 className="mt-6 text-2xl font-extrabold text-ink">
            {booking.status === "CONFIRMED"
              ? "Booking Confirmed!"
              : "Booking Received"}
          </h1>
          <p className="mt-2 text-sm text-ink-light">
            {booking.status === "CONFIRMED"
              ? "Your slot is locked in. See you on the turf!"
              : "We've recorded your booking. Payment is pending."}
          </p>

          <div className="mt-7 space-y-3 rounded-2xl border border-gray-100 bg-gray-50 p-5 text-left">
            <Detail
              icon={<CheckCircle2 className="h-4 w-4" />}
              label="Service"
              value={booking.service.name}
            />
            <Detail
              icon={<CalendarDays className="h-4 w-4" />}
              label="Date"
              value={formatDateLong(booking.date)}
            />
            <Detail
              icon={<Clock className="h-4 w-4" />}
              label="Time"
              value={`${booking.startTime} – ${booking.endTime}`}
            />
            <Detail
              icon={<IndianRupee className="h-4 w-4" />}
              label="Amount"
              value={formatINR(booking.amount)}
            />
          </div>

          <p className="mt-5 text-xs text-ink-muted">
            Booking ID: <span className="font-mono">{booking.id}</span>
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/dashboard" className="btn-primary flex-1">
              My Bookings <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/" className="btn-outline flex-1">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm text-ink-muted">
        {icon} {label}
      </span>
      <span className="text-sm font-semibold text-ink">{value}</span>
    </div>
  );
}

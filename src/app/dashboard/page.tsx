import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Clock, IndianRupee, Plus, Ticket } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";
import { formatDateLong, formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "My Bookings" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard");

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { service: true },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });

  const now = new Date();
  const upcoming = bookings.filter(
    (b) => new Date(b.date) >= new Date(now.toDateString()) && b.status !== "CANCELLED"
  );
  const confirmed = bookings.filter((b) => b.status === "CONFIRMED");
  const spent = confirmed.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">My Bookings</h1>
          <p className="mt-1 text-ink-light">
            Welcome back, {session.user.name?.split(" ")[0] ?? "player"} 👋
          </p>
        </div>
        <Link href="/book" className="btn-primary">
          <Plus className="h-4 w-4" /> New Booking
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Total bookings" value={String(bookings.length)} icon={<Ticket className="h-5 w-5" />} />
        <Stat label="Upcoming" value={String(upcoming.length)} icon={<CalendarDays className="h-5 w-5" />} />
        <Stat label="Total spent" value={formatINR(spent)} icon={<IndianRupee className="h-5 w-5" />} />
      </div>

      <div className="mt-10">
        {bookings.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand/15">
              <CalendarDays className="h-8 w-8 text-brand-600" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-ink">No bookings yet</h2>
            <p className="mt-2 text-sm text-ink-light">
              Reserve your first slot and it&apos;ll show up here.
            </p>
            <Link href="/book" className="btn-primary mt-6">
              Book Now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink text-2xl">
                    {b.service.name.toLowerCase().includes("cricket") ? "🏏" : "⚽"}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ink">{b.service.name}</h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        {formatDateLong(b.date)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {b.startTime} – {b.endTime}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-ink">
                    {formatINR(b.amount)}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    #{b.id.slice(-8)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/15 text-brand-700">
        {icon}
      </span>
      <div>
        <p className="text-sm text-ink-muted">{label}</p>
        <p className="text-2xl font-extrabold text-ink">{value}</p>
      </div>
    </div>
  );
}

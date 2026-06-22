import Link from "next/link";
import {
  CalendarCheck,
  IndianRupee,
  Clock3,
  Users,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";
import { formatINR, formatDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const startOfToday = new Date(new Date().toDateString());
  const startOfMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  const [
    totalBookings,
    confirmed,
    todayCount,
    userCount,
    revenueAgg,
    monthRevenueAgg,
    recent,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.booking.count({ where: { date: { gte: startOfToday } } }),
    prisma.user.count(),
    prisma.booking.aggregate({
      where: { status: "CONFIRMED" },
      _sum: { amount: true },
    }),
    prisma.booking.aggregate({
      where: { status: "CONFIRMED", createdAt: { gte: startOfMonth } },
      _sum: { amount: true },
    }),
    prisma.booking.findMany({
      include: { service: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const revenue = revenueAgg._sum.amount ?? 0;
  const monthRevenue = monthRevenueAgg._sum.amount ?? 0;

  const stats = [
    {
      label: "Total Bookings",
      value: String(totalBookings),
      icon: <CalendarCheck className="h-5 w-5" />,
      sub: `${confirmed} confirmed`,
    },
    {
      label: "Total Revenue",
      value: formatINR(revenue),
      icon: <IndianRupee className="h-5 w-5" />,
      sub: "from confirmed bookings",
    },
    {
      label: "This Month",
      value: formatINR(monthRevenue),
      icon: <TrendingUp className="h-5 w-5" />,
      sub: "revenue this month",
    },
    {
      label: "Upcoming Today+",
      value: String(todayCount),
      icon: <Clock3 className="h-5 w-5" />,
      sub: "today and beyond",
    },
    {
      label: "Registered Users",
      value: String(userCount),
      icon: <Users className="h-5 w-5" />,
      sub: "total accounts",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand-700">
                {s.icon}
              </span>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-ink">{s.value}</p>
            <p className="text-sm font-semibold text-ink-light">{s.label}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold text-ink">Recent Bookings</h2>
          <Link
            href="/admin/bookings"
            className="flex items-center gap-1 text-sm font-semibold text-brand-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">
            No bookings yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Slot</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recent.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-ink">
                        {b.firstName} {b.lastName}
                      </p>
                      <p className="text-xs text-ink-muted">{b.email}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-light">{b.service.name}</td>
                    <td className="px-5 py-3 text-ink-light">
                      {formatDateShort(b.date)}
                      <span className="block text-xs text-ink-muted">
                        {b.startTime}–{b.endTime}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-ink">
                      {formatINR(b.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

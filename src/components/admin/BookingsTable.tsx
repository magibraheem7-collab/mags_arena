"use client";

import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Search, Loader2, CheckCircle2, XCircle, Phone, Mail, Trash2 } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatINR, formatDateShort } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Booking = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  note: string | null;
  date: string;
  startTime: string;
  endTime: string;
  amount: number;
  status: string;
  createdAt: string;
  service: { name: string };
};

const FILTERS = ["ALL", "CONFIRMED", "PENDING", "CANCELLED"] as const;

export default function BookingsTable() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("ALL");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "ALL") params.set("status", status);
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/admin/bookings?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBookings(data.bookings);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(load, q ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function updateStatus(id: string, newStatus: string) {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Marked ${newStatus.toLowerCase()}`);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
    } catch {
      toast.error("Update failed");
    } finally {
      setBusy(null);
    }
  }

  async function removeBooking(id: string) {
    if (!confirm("Remove this booking permanently?")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/bookings?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Booking removed");
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch {
      toast.error("Delete failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card">
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatus(f)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                status === f
                  ? "bg-ink text-white"
                  : "bg-gray-100 text-ink-light hover:bg-gray-200"
              )}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone…"
            className="input py-2 pl-9 text-sm sm:w-72"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading…
        </div>
      ) : bookings.length === 0 ? (
        <p className="p-12 text-center text-sm text-ink-muted">
          No bookings found.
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
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id} className="align-top hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-ink">
                      {b.firstName} {b.lastName}
                    </p>
                    <a
                      href={`mailto:${b.email}`}
                      className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted hover:text-brand-700"
                    >
                      <Mail className="h-3 w-3" /> {b.email}
                    </a>
                    <a
                      href={`tel:${b.phone}`}
                      className="flex items-center gap-1 text-xs text-ink-muted hover:text-brand-700"
                    >
                      <Phone className="h-3 w-3" /> {b.phone}
                    </a>
                    {b.note && (
                      <p className="mt-1 max-w-[200px] text-xs italic text-ink-muted">
                        “{b.note}”
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-ink-light">{b.service.name}</td>
                  <td className="px-5 py-4 text-ink-light">
                    {formatDateShort(b.date)}
                    <span className="block text-xs text-ink-muted">
                      {b.startTime}–{b.endTime}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-ink">
                    {formatINR(b.amount)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5">
                      {b.status !== "CONFIRMED" && (
                        <button
                          disabled={busy === b.id}
                          onClick={() => updateStatus(b.id, "CONFIRMED")}
                          title="Confirm"
                          className="grid h-8 w-8 place-items-center rounded-lg bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {b.status !== "CANCELLED" && (
                        <button
                          disabled={busy === b.id}
                          onClick={() => updateStatus(b.id, "CANCELLED")}
                          title="Cancel"
                          className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        disabled={busy === b.id}
                        onClick={() => removeBooking(b.id)}
                        title="Delete permanently"
                        className="grid h-8 w-8 place-items-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-50"
                      >
                        {busy === b.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

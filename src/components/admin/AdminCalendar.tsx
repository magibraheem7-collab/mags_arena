"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Loader2,
  X,
  CalendarDays,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { cn, toDateKey, formatINR, formatDateLong } from "@/lib/utils";

type Service = {
  id: string;
  name: string;
  price: number;
};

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
  service: { name: string };
};

type Slot = { start: string; end: string; left: number; isPast: boolean };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function AdminCalendar({ services }: { services: Service[] }) {
  const today = new Date();
  const [view, setView] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selected, setSelected] = useState<string | null>(toDateKey(today));
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const year = view.getFullYear();
  const month = view.getMonth();
  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

  const loadMonth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings?month=${monthKey}`);
      const data = await res.json();
      if (!res.ok) throw new Error();
      setBookings(data.bookings);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  // counts per day (exclude cancelled)
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of bookings) {
      if (b.status === "CANCELLED") continue;
      const k = b.date.slice(0, 10);
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  }, [bookings]);

  const dayBookings = useMemo(
    () =>
      selected
        ? bookings
            .filter((b) => b.date.slice(0, 10) === selected)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
        : [],
    [bookings, selected]
  );

  // calendar grid
  const firstDay = new Date(year, month, 1).getDay();
  const leadingBlanks = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);

  async function updateStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Marked ${status.toLowerCase()}`);
      await loadMonth();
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
      await loadMonth();
    } catch {
      toast.error("Delete failed");
    } finally {
      setBusy(null);
    }
  }

  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      {/* Calendar */}
      <div className="card p-5">
        <div className="flex items-center justify-between pb-4">
          <button
            onClick={() => setView(new Date(year, month - 1, 1))}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-light hover:bg-gray-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-lg font-bold text-ink">
            {MONTHS[month]} {year}
          </h3>
          <button
            onClick={() => setView(new Date(year, month + 1, 1))}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-light hover:bg-gray-100"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-gray-100 pb-2">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              className="text-center text-xs font-semibold uppercase text-ink-muted"
            >
              {w}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-ink-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading…
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1 pt-2">
            {cells.map((date, i) => {
              if (!date) return <div key={i} className="aspect-square" />;
              const key = toDateKey(date);
              const isToday = key === toDateKey(today);
              const isSelected = key === selected;
              const count = counts.get(key) ?? 0;
              return (
                <button
                  key={i}
                  onClick={() => {
                    setSelected(key);
                    setShowAdd(false);
                  }}
                  className={cn(
                    "relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition",
                    isSelected
                      ? "bg-brand font-bold text-ink shadow-glow"
                      : "hover:bg-gray-100",
                    isToday && !isSelected && "ring-1 ring-brand-400"
                  )}
                >
                  <span>{date.getDate()}</span>
                  {count > 0 && (
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold",
                        isSelected ? "bg-ink text-brand" : "bg-ink text-white"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-xs text-ink-muted">
          The number badge shows active bookings on that day. Click a day to
          view, add, or remove bookings.
        </p>
      </div>

      {/* Day panel */}
      <div className="card flex flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
              <CalendarDays className="h-3.5 w-3.5" /> Selected day
            </p>
            <h3 className="mt-1 font-bold text-ink">
              {selected ? formatDateLong(selected) : "Pick a date"}
            </h3>
          </div>
          {selected && (
            <button
              onClick={() => setShowAdd((v) => !v)}
              className={cn(
                "btn shrink-0 px-3 py-2 text-sm",
                showAdd ? "btn-outline" : "btn-primary"
              )}
            >
              {showAdd ? (
                <>
                  <X className="h-4 w-4" /> Close
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add
                </>
              )}
            </button>
          )}
        </div>

        {showAdd && selected && (
          <AddBookingForm
            services={services}
            date={selected}
            onDone={async () => {
              setShowAdd(false);
              await loadMonth();
            }}
          />
        )}

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
          {dayBookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              No bookings on this day.
            </p>
          ) : (
            dayBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-gray-100 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">
                    {b.startTime}–{b.endTime}
                  </span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-1 text-sm text-ink-light">{b.service.name}</p>
                <p className="text-sm font-semibold text-ink">
                  {b.firstName} {b.lastName}
                </p>
                <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink-muted">
                  {b.phone && (
                    <a href={`tel:${b.phone}`} className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {b.phone}
                    </a>
                  )}
                  {b.email && (
                    <a
                      href={`mailto:${b.email}`}
                      className="flex items-center gap-1"
                    >
                      <Mail className="h-3 w-3" /> {b.email}
                    </a>
                  )}
                </div>
                {b.note && (
                  <p className="mt-1 text-xs italic text-ink-muted">“{b.note}”</p>
                )}
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">
                    {formatINR(b.amount)}
                  </span>
                  <div className="flex gap-1.5">
                    {b.status !== "CONFIRMED" && (
                      <button
                        disabled={busy === b.id}
                        onClick={() => updateStatus(b.id, "CONFIRMED")}
                        title="Confirm"
                        className="grid h-7 w-7 place-items-center rounded-lg bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    {b.status !== "CANCELLED" && (
                      <button
                        disabled={busy === b.id}
                        onClick={() => updateStatus(b.id, "CANCELLED")}
                        title="Cancel"
                        className="grid h-7 w-7 place-items-center rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      disabled={busy === b.id}
                      onClick={() => removeBooking(b.id)}
                      title="Delete permanently"
                      className="grid h-7 w-7 place-items-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-50"
                    >
                      {busy === b.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AddBookingForm({
  services,
  date,
  onDone,
}: {
  services: Service[];
  date: string;
  onDone: () => void;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    serviceId: services[0]?.id ?? "",
    startTime: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    note: "",
    status: "CONFIRMED",
  });

  useEffect(() => {
    setLoadingSlots(true);
    fetch(`/api/availability?date=${date}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .catch(() => toast.error("Could not load slots"))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  async function submit() {
    if (!form.serviceId || !form.startTime || !form.firstName.trim()) {
      toast.error("Service, slot and first name are required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Booking added");
      onDone();
    } catch (e: any) {
      toast.error(e.message || "Failed to add booking");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-brand-300 bg-brand/5 p-4">
      <p className="text-sm font-bold text-ink">New booking</p>

      <div>
        <label className="label text-xs">Service</label>
        <select
          className="input py-2 text-sm"
          value={form.serviceId}
          onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — {formatINR(s.price)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label text-xs">Time slot</label>
        {loadingSlots ? (
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading slots…
          </p>
        ) : (
          <select
            className="input py-2 text-sm"
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          >
            <option value="">Select a slot…</option>
            {slots.map((s) => (
              <option key={s.start} value={s.start} disabled={s.left <= 0}>
                {s.start}–{s.end} {s.left <= 0 ? "(full)" : `(${s.left} left)`}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <input
          className="input py-2 text-sm"
          placeholder="First name *"
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
        />
        <input
          className="input py-2 text-sm"
          placeholder="Last name"
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
        />
      </div>
      <input
        className="input py-2 text-sm"
        placeholder="Phone"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <input
        className="input py-2 text-sm"
        placeholder="Email (optional)"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        className="input py-2 text-sm"
        placeholder="Note (optional)"
        value={form.note}
        onChange={(e) => setForm({ ...form, note: e.target.value })}
      />

      <div>
        <label className="label text-xs">Status</label>
        <select
          className="input py-2 text-sm"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="CONFIRMED">Confirmed</option>
          <option value="PENDING">Pending</option>
        </select>
      </div>

      <button
        onClick={submit}
        disabled={saving}
        className="btn-primary w-full py-2 text-sm"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Plus className="h-4 w-4" /> Add booking
          </>
        )}
      </button>
    </div>
  );
}

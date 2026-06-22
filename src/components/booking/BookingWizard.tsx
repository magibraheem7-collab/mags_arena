"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ListChecks,
  CalendarDays,
  FileText,
  CheckCircle2,
  Check,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Loader2,
  Clock,
  Sun,
  Sunrise,
  Sunset,
  Moon,
} from "lucide-react";
import { cn, formatINR, formatDateLong } from "@/lib/utils";
import { PERIOD_ORDER, type SlotPeriod } from "@/lib/config";
import Calendar from "./Calendar";
import { loadRazorpayScript } from "@/lib/loadRazorpay";

type Service = {
  id: string;
  name: string;
  slug: string;
  description: string;
  durationMin: number;
  price: number;
  hasLights: boolean;
};

type Slot = {
  start: string;
  end: string;
  period: SlotPeriod;
  left: number;
  capacity: number;
  isPast: boolean;
};

const STEPS = [
  { key: "service", label: "Service", icon: ListChecks },
  { key: "datetime", label: "Date & Time", icon: CalendarDays },
  { key: "details", label: "Basic Details", icon: FileText },
  { key: "summary", label: "Summary", icon: CheckCircle2 },
] as const;

const PERIOD_ICON: Record<SlotPeriod, typeof Sun> = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
  Night: Moon,
};

export default function BookingWizard({ services }: { services: Service[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [serviceId, setServiceId] = useState<string | null>(
    services[0]?.id ?? null
  );
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [details, setDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    countryCode: "+91",
    phone: "",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const service = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  // Load availability when date changes
  useEffect(() => {
    if (!dateKey) return;
    setLoadingSlots(true);
    setSlot(null);
    fetch(`/api/availability?date=${dateKey}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .catch(() => toast.error("Could not load slots"))
      .finally(() => setLoadingSlots(false));
  }, [dateKey]);

  const grouped = useMemo(() => {
    const m = new Map<SlotPeriod, Slot[]>();
    for (const s of slots) {
      if (!m.has(s.period)) m.set(s.period, []);
      m.get(s.period)!.push(s);
    }
    return m;
  }, [slots]);

  function canProceed() {
    if (step === 0) return Boolean(serviceId);
    if (step === 1) return Boolean(dateKey && slot && slot.left > 0);
    if (step === 2)
      return (
        details.firstName.trim() &&
        details.lastName.trim() &&
        /\S+@\S+\.\S+/.test(details.email) &&
        details.phone.trim().length >= 7
      );
    return true;
  }

  async function handlePay() {
    if (!service || !dateKey || !slot) return;
    setSubmitting(true);
    try {
      const payload = {
        serviceId: service.id,
        date: dateKey,
        startTime: slot.start,
        endTime: slot.end,
        firstName: details.firstName.trim(),
        lastName: details.lastName.trim(),
        email: details.email.trim(),
        phone: `${details.countryCode} ${details.phone}`.trim(),
        note: details.note.trim(),
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      if (data.mode === "free") {
        toast.success("Booking confirmed!");
        router.push(`/booking/success?id=${data.bookingId}`);
        return;
      }

      // Razorpay checkout
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Could not load payment gateway");

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount * 100,
        currency: data.currency,
        name: "MAG Sports Arena",
        description: data.service,
        order_id: data.orderId,
        prefill: {
          name: data.customer.name,
          email: data.customer.email,
          contact: data.customer.phone,
        },
        theme: { color: "#d8f000" },
        handler: async (resp: any) => {
          const v = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingId: data.bookingId,
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            }),
          });
          const vd = await v.json();
          if (v.ok) {
            toast.success("Payment successful! Booking confirmed.");
            router.push(`/booking/success?id=${data.bookingId}`);
          } else {
            toast.error(vd.error || "Payment verification failed");
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            toast("Payment cancelled", { icon: "⚠️" });
          },
        },
      });
      rzp.on("payment.failed", () => {
        toast.error("Payment failed. Please try again.");
        setSubmitting(false);
      });
      rzp.open();
    } catch (e: any) {
      toast.error(e.message || "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Stepper — horizontal on mobile, vertical sidebar on desktop */}
      <aside className="card h-fit p-2 sm:p-3 lg:sticky lg:top-24">
        <div className="flex gap-1 lg:flex-col lg:gap-0">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            const Icon = s.icon;
            return (
              <div key={s.key} className="relative flex-1 lg:flex-none">
                <button
                  type="button"
                  onClick={() => i < step && setStep(i)}
                  disabled={i > step}
                  className={cn(
                    "flex w-full flex-col items-center gap-1.5 rounded-xl px-1.5 py-2.5 text-center transition lg:flex-row lg:gap-3 lg:px-3 lg:py-3 lg:text-left",
                    active && "bg-brand/15",
                    i < step && "hover:bg-gray-50",
                    i > step && "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition lg:h-10 lg:w-10",
                      active && "bg-brand text-ink",
                      done && "bg-brand text-ink",
                      !active && !done && "bg-gray-100 text-ink-muted"
                    )}
                  >
                    {done ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-semibold leading-tight sm:text-xs lg:text-sm",
                      active
                        ? "text-brand-700"
                        : done
                        ? "text-ink"
                        : "text-ink-muted"
                    )}
                  >
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div className="ml-[31px] hidden h-3 w-px bg-gray-200 lg:block" />
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Step content */}
      <div className="card min-h-[460px] p-6 sm:p-8">
        {/* STEP 0 — Service */}
        {step === 0 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-ink">Select Service</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Choose what you&apos;d like to play.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {services.map((s) => {
                const sel = s.id === serviceId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceId(s.id)}
                    className={cn(
                      "relative rounded-2xl border-2 p-5 text-left transition",
                      sel
                        ? "border-brand-400 bg-brand/5 shadow-glow"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {sel && (
                      <span className="absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full bg-brand text-ink">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    <div className="flex items-start gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink text-2xl">
                        {s.name.toLowerCase().includes("cricket") ? "🏏" : "⚽"}
                      </span>
                      <div className="pr-6">
                        <h3 className="font-bold text-ink">{s.name}</h3>
                        <p className="mt-1 text-sm text-ink-light">
                          {s.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1.5 text-ink-muted">
                        <Clock className="h-4 w-4" /> {s.durationMin / 60} h
                      </span>
                      {s.hasLights && (
                        <span className="flex items-center gap-1.5 text-ink-muted">
                          <Lightbulb className="h-4 w-4" /> Floodlit
                        </span>
                      )}
                      <span className="ml-auto rounded-lg bg-brand px-3 py-1 font-bold text-ink">
                        {formatINR(s.price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 1 — Date & Time */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-ink">Date &amp; Time</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Pick a date, then choose an available slot.
            </p>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
              <div className="rounded-2xl border border-gray-100 p-4">
                <Calendar selected={dateKey} onSelect={setDateKey} />
              </div>

              <div>
                <h3 className="font-bold text-ink">Time Slot</h3>
                {!dateKey ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    Select a date to see available time slots.
                  </p>
                ) : loadingSlots ? (
                  <div className="mt-6 flex items-center gap-2 text-ink-muted">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading slots…
                  </div>
                ) : (
                  <div className="mt-3 max-h-[420px] space-y-5 overflow-y-auto pr-1">
                    {PERIOD_ORDER.map((period) => {
                      const list = grouped.get(period);
                      if (!list || list.length === 0) return null;
                      const PIcon = PERIOD_ICON[period];
                      return (
                        <div key={period}>
                          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
                            <PIcon className="h-4 w-4" /> {period}
                          </p>
                          <div className="space-y-2">
                            {list.map((s) => {
                              const disabled = s.isPast || s.left <= 0;
                              const sel = slot?.start === s.start;
                              return (
                                <button
                                  key={s.start}
                                  type="button"
                                  disabled={disabled}
                                  onClick={() => setSlot(s)}
                                  className={cn(
                                    "flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left transition",
                                    sel
                                      ? "border-brand-400 bg-brand/10 shadow-glow"
                                      : "border-gray-200 hover:border-gray-300",
                                    disabled &&
                                      "cursor-not-allowed border-gray-100 bg-gray-50 opacity-60 hover:border-gray-100"
                                  )}
                                >
                                  <span className="text-sm font-semibold text-ink">
                                    {s.start} – {s.end}
                                  </span>
                                  <span
                                    className={cn(
                                      "text-xs font-medium",
                                      s.left > 0 ? "text-ink-muted" : "text-red-500"
                                    )}
                                  >
                                    {s.isPast
                                      ? "Past"
                                      : s.left > 0
                                      ? `${s.left} slot${s.left > 1 ? "s" : ""} left`
                                      : "Full"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 — Basic Details */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-ink">Basic Details</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Tell us who&apos;s booking.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label">
                  First name <span className="text-red-500">*</span>
                </label>
                <input
                  className="input"
                  placeholder="Enter your first name"
                  value={details.firstName}
                  onChange={(e) =>
                    setDetails({ ...details, firstName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label">
                  Last name <span className="text-red-500">*</span>
                </label>
                <input
                  className="input"
                  placeholder="Enter your last name"
                  value={details.lastName}
                  onChange={(e) =>
                    setDetails({ ...details, lastName: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">
                  Email address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="Enter your email address"
                  value={details.email}
                  onChange={(e) =>
                    setDetails({ ...details, email: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    className="input w-28 shrink-0"
                    value={details.countryCode}
                    onChange={(e) =>
                      setDetails({ ...details, countryCode: e.target.value })
                    }
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                    <option value="+971">🇦🇪 +971</option>
                  </select>
                  <input
                    className="input"
                    placeholder="08123 456789"
                    value={details.phone}
                    onChange={(e) =>
                      setDetails({
                        ...details,
                        phone: e.target.value.replace(/[^\d\s]/g, ""),
                      })
                    }
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Note (optional)</label>
                <textarea
                  rows={3}
                  className="input resize-none"
                  placeholder="Anything we should know? (e.g. number of players)"
                  value={details.note}
                  onChange={(e) =>
                    setDetails({ ...details, note: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — Summary */}
        {step === 3 && service && dateKey && slot && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-ink">Summary</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Review your booking before payment.
            </p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100">
              <Row label="Service" value={service.name} />
              <Row label="Date" value={formatDateLong(dateKey)} />
              <Row label="Time" value={`${slot.start} – ${slot.end}`} />
              <Row
                label="Name"
                value={`${details.firstName} ${details.lastName}`}
              />
              <Row label="Email" value={details.email} />
              <Row
                label="Phone"
                value={`${details.countryCode} ${details.phone}`}
              />
              {details.note && <Row label="Note" value={details.note} />}
              <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
                <span className="font-semibold">Total Amount</span>
                <span className="text-xl font-extrabold text-brand">
                  {formatINR(service.price)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted">
              By proceeding you agree to MAG Sports Arena&apos;s booking terms.
              Payment is processed securely via Razorpay.
            </p>
          </div>
        )}

        {/* Footer nav */}
        <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || submitting}
            className="btn-outline disabled:opacity-0"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => canProceed() && setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="btn-primary"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePay}
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  Pay {service ? formatINR(service.price) : ""}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5 last:border-0">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-right text-sm font-semibold text-ink">{value}</span>
    </div>
  );
}

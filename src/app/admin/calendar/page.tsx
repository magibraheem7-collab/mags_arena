import AdminCalendar from "@/components/admin/AdminCalendar";
import { getActiveServices } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const services = await getActiveServices();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-ink">Bookings Calendar</h2>
        <p className="text-sm text-ink-light">
          See every day at a glance. Click a date to view, add a walk-in
          booking, or remove one.
        </p>
      </div>
      <AdminCalendar
        services={services.map((s) => ({
          id: s.id,
          name: s.name,
          price: s.price,
        }))}
      />
    </div>
  );
}

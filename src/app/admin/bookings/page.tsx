import BookingsTable from "@/components/admin/BookingsTable";

export const dynamic = "force-dynamic";

export default function AdminBookingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-ink">All Bookings</h2>
        <p className="text-sm text-ink-light">
          Search, filter and manage every booking made on the arena.
        </p>
      </div>
      <BookingsTable />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import BookingWizard from "@/components/booking/BookingWizard";
import { getActiveServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book Your Slot",
  description:
    "Book your turf slot at MAG Sports Arena, Hyderabad. Select a service, pick your date & time, and pay securely online.",
};

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const services = await getActiveServices();

  return (
    <div className="stadium-bg min-h-screen">
      <div className="container-page py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Fun for Friends &amp; Sports — Book Your Slot Today!
          </h1>
          <p className="mt-2 text-ink-light">
            Four quick steps and you&apos;re on the turf.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="card mx-auto max-w-lg p-10 text-center">
            <h2 className="text-xl font-bold text-ink">
              Booking is being set up
            </h2>
            <p className="mt-2 text-sm text-ink-light">
              Services haven&apos;t been configured yet. Please run the database
              seed, or contact us to book directly.
            </p>
            <Link href="/contact" className="btn-primary mt-6">
              Contact Us
            </Link>
          </div>
        ) : (
          <BookingWizard services={services} />
        )}
      </div>
    </div>
  );
}

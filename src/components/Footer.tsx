import Link from "next/link";
import { MapPin, Phone, Mail, Clock, Star } from "lucide-react";
import Logo from "./Logo";
import { SITE } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            {SITE.tagline}. Book lush green turf for cricket &amp; football —
            day or night, by the hour.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm">
            <Star className="h-4 w-4 fill-brand text-brand" />
            <span className="font-semibold">{SITE.rating}/5</span>
            <span className="text-white/50">· {SITE.reviewCount} reviews</span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-brand">
            Quick Links
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/60">
            <li><Link href="/" className="hover:text-brand">Home</Link></li>
            <li><Link href="/about" className="hover:text-brand">About Us</Link></li>
            <li><Link href="/book" className="hover:text-brand">Book a Slot</Link></li>
            <li><Link href="/contact" className="hover:text-brand">Contact</Link></li>
            <li><Link href="/dashboard" className="hover:text-brand">My Bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-brand">
            Contact
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-white/60">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand" />
              <a href={`tel:${SITE.phoneRaw}`} className="hover:text-brand">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brand" />
              <a href={`mailto:${SITE.email}`} className="hover:text-brand">
                {SITE.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-brand" />
              <span>{SITE.hours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-brand">
            Find Us
          </h4>
          <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
            <iframe
              title="MAG Sports Arena location"
              src="https://www.google.com/maps?q=MAG%20Sports%20Arena%20Upperpally%20Hyderabad&output=embed"
              className="h-40 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p>Built for the love of the game ⚽🏏</p>
        </div>
      </div>
    </footer>
  );
}

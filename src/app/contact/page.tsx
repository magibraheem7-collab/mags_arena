import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with ${SITE.name} in Hyderabad. Call ${SITE.phone} or email ${SITE.email}.`,
};

const DETAILS = [
  {
    icon: MapPin,
    label: "Address",
    value: SITE.address,
    href: SITE.mapsUrl,
  },
  {
    icon: Phone,
    label: "Phone",
    value: SITE.phone,
    href: `tel:${SITE.phoneRaw}`,
  },
  {
    icon: Mail,
    label: "Email",
    value: SITE.email,
    href: `mailto:${SITE.email}`,
  },
  { icon: Clock, label: "Hours", value: SITE.hours },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Contact Us"
        subtitle="Have a question or want to book the arena for an event? We're open 24 hours — reach out anytime."
      />

      <section className="py-16">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            {DETAILS.map((d) => {
              const Inner = (
                <div className="flex items-start gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand-700">
                    <d.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wide text-ink-muted">
                      {d.label}
                    </p>
                    <p className="mt-1 text-ink">{d.value}</p>
                  </div>
                </div>
              );
              return (
                <div key={d.label} className="card p-6">
                  {d.href ? (
                    <a
                      href={d.href}
                      target={d.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="block transition hover:opacity-80"
                    >
                      {Inner}
                    </a>
                  ) : (
                    Inner
                  )}
                </div>
              );
            })}

            <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-card">
              <iframe
                title="MAG Sports Arena map"
                src="https://www.google.com/maps?q=MAG%20Sports%20Arena%20Upperpally%20Hyderabad&output=embed"
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="card h-fit p-8">
            <h2 className="text-2xl font-bold text-ink">Send us a message</h2>
            <p className="mt-2 text-sm text-ink-light">
              Fill in the form and we&apos;ll get back to you as soon as
              possible.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

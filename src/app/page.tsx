import Link from "next/link";
import Image from "next/image";
import {
  Lightbulb,
  Clock,
  Trophy,
  User,
  Users,
  Briefcase,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Hero from "@/components/home/Hero";
import Reviews from "@/components/home/Reviews";
import Reveal from "@/components/Reveal";
import { getGalleryImages } from "@/lib/data";
import { SITE } from "@/lib/config";
import { formatINR } from "@/lib/utils";

export const revalidate = 60;

const FEATURES = [
  {
    icon: Trophy,
    title: "Premier Sporting Facility",
    desc: "Meticulously maintained grounds — the ideal setting for cricket and football enthusiasts of all levels.",
  },
  {
    icon: Clock,
    title: "Convenient Hourly Bookings",
    desc: "Flexibility is key. Reserve your preferred slot and make the most of every moment on our exceptional grounds.",
  },
  {
    icon: Lightbulb,
    title: "Night Cricket or Football",
    desc: "Our advanced floodlighting keeps the games going well into the night — thrilling under-the-lights matches.",
  },
];

const AUDIENCE = [
  {
    icon: User,
    title: "Individuals",
    desc: "Enjoy a casual game with friends or practice your skills. Our grounds are open to every sports enthusiast.",
  },
  {
    icon: Users,
    title: "Teams & Clubs",
    desc: "Training sessions, practice matches or friendly competitions — elevate your team in a professional environment.",
  },
  {
    icon: Briefcase,
    title: "Corporates",
    desc: "Boost team bonding and work-life balance with corporate sports events and team-building activities.",
  },
  {
    icon: GraduationCap,
    title: "Institutes",
    desc: "An ideal space for schools and colleges to organise sports activities, tournaments and PE programs.",
  },
];

export default async function HomePage() {
  const gallery = await getGalleryImages();
  const heroImg = gallery.find((g) => g.category === "hero")?.url;
  const galleryImgs = gallery.filter((g) => g.category !== "hero").slice(0, 6);

  return (
    <>
      <Hero image={heroImg} />

      {/* Intro / About strip */}
      <section className="py-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">Welcome to {SITE.name}</span>
            <h2 className="section-title mt-4">
              Premier Sporting Facility in Hyderabad
            </h2>
            <p className="mt-5 leading-relaxed text-ink-light">
              MAG Sports Arena is a dynamic outdoor playground in the heart of
              Hyderabad, dedicated to fostering a love for sports and empowering
              athletes of all levels. Our spacious, meticulously maintained turf
              is the ultimate venue for cricket and football — and with
              state-of-the-art floodlighting, the ground comes alive even after
              the sun sets.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Lush green, well-maintained turf",
                "Professionally designed cricket pitch",
                "Floodlit for day & night matches",
                "Open 24 hours, easy hourly booking",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3 text-ink-light">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex gap-4">
              <Link href="/book" className="btn-primary">
                Book Your Slot <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/about" className="btn-outline">
                About Us
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                {(galleryImgs.length
                  ? galleryImgs.slice(0, 4)
                  : [{ id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }]
                ).map((g: any, i) => (
                  <div
                    key={g.id ?? i}
                    className={`overflow-hidden rounded-2xl shadow-card ${
                      i % 3 === 0 ? "row-span-2 h-full" : "h-44"
                    }`}
                  >
                    {g.url ? (
                      <Image
                        src={g.url}
                        alt={g.alt ?? "MAG Sports Arena"}
                        width={600}
                        height={600}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-brand-200 to-brand-400" />
                    )}
                  </div>
                ))}
              </div>
              <div className="absolute -bottom-4 left-2 rounded-2xl bg-ink px-5 py-3 text-white shadow-soft sm:-bottom-5 sm:-left-5 sm:px-6 sm:py-4">
                <p className="text-3xl font-extrabold text-brand">{SITE.rating}/5</p>
                <p className="text-xs text-white/60">
                  {SITE.reviewCount} Google reviews
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Why MAG</span>
            <h2 className="section-title mt-4">
              Best Outdoor Sports Arena in Hyderabad
            </h2>
            <p className="mt-4 text-ink-light">
              Immerse yourself in the finest sports environment available. Every
              aspect of our facility is designed to enhance your sporting
              experience.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.1}>
                <div className="card h-full p-7 transition hover:-translate-y-1 hover:shadow-soft">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand/15 text-brand-700">
                    <f.icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-ink">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-light">
                    {f.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Who can book */}
      <section className="py-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Open to everyone</span>
            <h2 className="section-title mt-4">Who Can Book Our Arena?</h2>
            <p className="mt-4 text-ink-light">
              Whether you&apos;re an individual or part of an organization, MAG
              Sports Arena welcomes you.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map((a, i) => (
              <Reveal key={a.title} delay={i * 0.08}>
                <div className="group relative h-full overflow-hidden rounded-2xl border border-gray-100 bg-white p-7 shadow-card transition hover:border-brand-300">
                  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand/10 transition group-hover:scale-150" />
                  <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-ink text-brand">
                    <a.icon className="h-7 w-7" />
                  </div>
                  <h3 className="relative mt-5 text-lg font-bold text-ink">
                    {a.title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-ink-light">
                    {a.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      {galleryImgs.length > 0 && (
        <section className="bg-gray-50 py-20">
          <div className="container-page">
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">Gallery</span>
              <h2 className="section-title mt-4">Inside the Arena</h2>
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
              {galleryImgs.map((g) => (
                <div
                  key={g.id}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-card"
                >
                  <Image
                    src={g.url}
                    alt={g.alt}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Reviews />

      {/* CTA */}
      <section className="py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center sm:px-16">
            <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-brand/20 blur-2xl" />
            <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-brand/20 blur-2xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                Book your slot now and experience the ultimate sporting
                destination.
              </h2>
              <p className="mt-4 text-white/60">
                Reserve your turf in under a minute — pay securely online and
                you&apos;re all set to play.
              </p>
              <Link href="/book" className="btn-primary mt-8 text-base">
                Book Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

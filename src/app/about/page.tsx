import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles, Users2, HeartHandshake, Lightbulb, Target } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "MAG Sports Arena — the premier sports facility in Hyderabad. Well-maintained turf, floodlit ground, sports academy and an inclusive environment for all.",
};

const SECTIONS = [
  {
    icon: Sparkles,
    title: "Well Maintained Turf",
    body: "We take immense pride in being a catalyst for growth in the sporting community. Our spacious, meticulously maintained turf serves as the ultimate venue for cricket and football enthusiasts in Hyderabad. Equipped with state-of-the-art lighting, our ground comes alive even after the sun sets — for thrilling matches, intense training sessions and unforgettable moments under the floodlights.",
  },
  {
    icon: Target,
    title: "Aspiring Athletes of Hyderabad",
    body: "One of our primary objectives is to nurture talent and empower aspiring athletes. Through our renowned sports academy we offer comprehensive training programs led by experienced coaches — a breeding ground for champions, providing personalized guidance, cutting-edge facilities and a supportive environment that enables athletes to reach their full potential.",
  },
  {
    icon: Users2,
    title: "Promoting Team Building",
    body: "We understand the significance of team dynamics and the joy of playing together. Whether it's corporate teams seeking team-building exercises or groups of friends looking for friendly competition, our turf is the ideal space to bond, connect and experience the thrill of teamwork — for events and tournaments of every kind.",
  },
  {
    icon: HeartHandshake,
    title: "Inclusive Environment for Sports",
    body: "Beyond our commitment to sports, we are dedicated to creating an inclusive and welcoming environment for all. We believe in the power of sports to unite people, break barriers and foster camaraderie — a positive atmosphere where individuals, corporates and teams feel inspired, motivated and empowered to push their limits.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Us"
        title="Welcome to MAG Sports Arena"
        subtitle="Premier Sports Facility in Hyderabad — dedicated to fostering a love for sports and empowering athletes of all levels."
      />

      <section className="py-16">
        <div className="container-page max-w-4xl">
          <Reveal>
            <p className="text-lg leading-relaxed text-ink-light">
              Welcome to <strong className="text-ink">MAG Sports Arena</strong>,
              the premier sports facility in Hyderabad. As passionate sports
              enthusiasts, we have created a dynamic outdoor playground that
              caters to the needs of individuals, corporates and teams —
              providing an unmatched sporting experience in the heart of
              Hyderabad.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {SECTIONS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <div className="card h-full p-7">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand/15 text-brand-700">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-ink">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-light">
                    {s.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-12 rounded-3xl bg-ink p-8 text-white sm:p-12">
              <Lightbulb className="h-10 w-10 text-brand" />
              <h3 className="mt-4 text-2xl font-bold">
                Join us at MAG Sports Arena in Hyderabad
              </h3>
              <p className="mt-4 leading-relaxed text-white/70">
                Celebrate the spirit of sportsmanship, nurture talent and create
                unforgettable sporting experiences. Whether you&apos;re an
                individual seeking personal growth, a corporate team looking for
                team-building activities, or a group of friends wanting friendly
                competition — our premier facility is the ultimate destination
                for all your sporting aspirations. Experience the joy of sports
                at MAG Sports Arena, where passion meets excellence.
              </p>
              <Link href="/book" className="btn-primary mt-8">
                Book Your Slot <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

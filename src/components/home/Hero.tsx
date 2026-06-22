import Link from "next/link";
import { Star, ArrowRight, Zap } from "lucide-react";
import { SITE } from "@/lib/config";

export default function Hero({ image }: { image?: string }) {
  const bg =
    image ||
    "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1920&q=80";

  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${bg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />

      <div className="container-page relative grid min-h-[88vh] items-center py-20">
        <div className="max-w-2xl animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand">
            <Zap className="h-3.5 w-3.5" /> {SITE.tagline}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Unleash Your{" "}
            <span className="relative text-brand sm:whitespace-nowrap">
              Sporting Passion
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            Experience the thrill of cricket and football on a lush green turf
            and a professionally designed pitch. Floodlit, well-maintained, and
            open 24 hours — book by the hour and take your game to the next
            level.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/book" className="btn-primary text-base">
              Book Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="btn text-base text-white ring-1 ring-white/20 hover:bg-white/10"
            >
              Learn More
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-brand text-brand" />
                ))}
              </div>
              <span className="text-sm font-semibold text-white">
                {SITE.rating}/5
              </span>
              <span className="text-sm text-white/50">
                · {SITE.reviewCount} Google reviews
              </span>
            </div>
            <div className="hidden h-8 w-px bg-white/20 sm:block" />
            <div className="text-sm text-white/70">
              <span className="font-bold text-white">Cricket</span> · Football ·
              &amp; More
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

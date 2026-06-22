"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import StarRating from "@/components/StarRating";
import { REVIEWS } from "@/lib/reviews";
import { SITE } from "@/lib/config";

export default function Reviews() {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const pages = Math.ceil(REVIEWS.length / perPage);
  const visible = REVIEWS.slice(page * perPage, page * perPage + perPage);

  return (
    <section className="bg-gray-50 py-20">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Testimonials</span>
            <h2 className="section-title mt-4">
              What Our Clients Say About Us?
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <StarRating rating={SITE.rating} size={20} />
              <span className="font-bold text-ink">{SITE.rating}/5</span>
              <span className="text-ink-muted">
                from {SITE.reviewCount} Google reviews
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={SITE.reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              View on Google
            </a>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => (p - 1 + pages) % pages)}
                className="grid h-11 w-11 place-items-center rounded-full border border-gray-200 bg-white transition hover:border-brand-400 hover:bg-brand/10"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setPage((p) => (p + 1) % pages)}
                className="grid h-11 w-11 place-items-center rounded-full border border-gray-200 bg-white transition hover:border-brand-400 hover:bg-brand/10"
                aria-label="Next reviews"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {visible.map((r, i) => (
            <div
              key={`${page}-${i}`}
              className="card animate-fade-up p-6"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <Quote className="h-8 w-8 text-brand-300" />
              <p className="mt-3 text-sm leading-relaxed text-ink-light">
                {r.text}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span
                  className="grid h-11 w-11 place-items-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: r.avatarColor }}
                >
                  {r.name[0]}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{r.name}</p>
                  <div className="flex items-center gap-2">
                    <StarRating rating={r.rating} size={13} />
                    <span className="text-xs text-ink-muted">{r.date}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`h-2 rounded-full transition-all ${
                i === page ? "w-8 bg-brand-400" : "w-2 bg-gray-300"
              }`}
              aria-label={`Go to review page ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

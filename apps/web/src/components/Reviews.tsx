"use client";
import { useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";
import Reveal from "./Reveal";
import { CountUp, SpotlightCard, TiltedCard } from "./motion/react-bits";

const REVIEW_IMAGES = [
  "/tunisia/el-jem-tunnel.jpg",
  "/tunisia/ksar-ghilane-dunes.jpg",
  "/tunisia/port-el-kantaoui-marina.jpg",
  "/tunisia/chott-el-djerid-salt.jpg",
];

export default function Reviews({
  lang,
  items,
  photos = [],
}: {
  lang: Locale;
  items: any[];
  photos?: any[];
}) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;

  const avg = items.reduce((s, r) => s + r.rating, 0) / items.length;
  const r = items[active % items.length];
  const imgPool = photos.length ? photos.map((p) => p.url) : REVIEW_IMAGES;
  const curImg = imgPool[active % imgPool.length];

  const step = (delta: number) =>
    setActive((prev) => (prev + delta + items.length) % items.length);

  function heading() {
    if (lang === "en") {
      return (
        <>
          Rated {avg.toFixed(1)} <span className="font-playfair italic">stars</span> by{" "}
          <span className="font-playfair italic">happy travelers</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Mit {avg.toFixed(1)} <span className="font-playfair italic">Sternen</span> bewertet von{" "}
          <span className="font-playfair italic">Reisenden</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Noté {avg.toFixed(1)} <span className="font-playfair italic">étoiles</span> par nos{" "}
          <span className="font-playfair italic">voyageurs</span>
        </>
      );
    }
    return td(lang, "rev_h2");
  }

  return (
    <section id="reviews" className="overflow-hidden py-14 lg:py-20 bg-white">
      <div className="wf-container">
        <Reveal>
          <div className="mx-auto mb-10 w-full max-w-2xl space-y-4 text-center lg:mb-12">
            <span className="tag">{td(lang, "nav_reviews")}</span>
            <h2 className="w-full text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
              {heading()}
            </h2>
          </div>
        </Reveal>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-stretch lg:gap-8">
          {/* Left synced photo panel with React Bits TiltedCard */}
          <div className="lg:w-[44%] h-64 sm:h-80 lg:h-[420px]">
            <TiltedCard maxTilt={4.5} scale={1.015} className="rounded-3xl">
              <div className="h-full w-full overflow-hidden rounded-3xl bg-gray-light shadow-4xl">
                <img
                  key={curImg}
                  src={curImg}
                  alt={r.name}
                  className="h-full w-full object-cover transition-opacity duration-500"
                />
              </div>
            </TiltedCard>
          </div>

          {/* Right Wayfare testimonial card with React Bits SpotlightCard */}
          <div className="lg:w-[54%] flex flex-col justify-between">
            <SpotlightCard
              spotlightColor="rgba(0, 117, 149, 0.1)"
              className="shadow-4xl border-gray-light flex-1 rounded-3xl border bg-white"
            >
            <div className="flex h-full flex-col items-start justify-between p-6 text-black sm:p-8 lg:p-10">
              <div className="w-full">
                <img src="/wayfare/quote.svg" alt="" aria-hidden="true" className="h-12 sm:h-14 w-auto" />
                <div className="mt-4 mb-6 flex gap-2" role="img" aria-label={`${r.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <svg
                      key={idx}
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill={idx < r.rating ? "#ffd230" : "#e5e7eb"}
                      stroke={idx < r.rating ? "#ffd230" : "#e5e7eb"}
                      aria-hidden="true"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
                <blockquote className="text-base sm:text-lg lg:text-xl leading-relaxed text-gray-dark">
                  “{r.text}”
                </blockquote>
              </div>

              <div className="mt-8 w-full flex flex-wrap items-end justify-between gap-4 border-t border-black pt-4">
                <div>
                  <h4 className="text-lg font-medium text-black">{r.name}</h4>
                  <p className="text-sm text-gray">
                    {r.country}
                    {r.verified && (
                      <span className="ms-2 inline-flex items-center gap-1 text-xs font-semibold text-green">
                        ✓ {td(lang, "verified")}
                      </span>
                    )}
                  </p>
                </div>

                {items.length > 1 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={td(lang, "prev")}
                      onClick={() => step(-1)}
                      className="bg-gray-light text-gray grid size-10 place-content-center rounded-full ring-[1.5px] ring-black/5 transition ring-inset hover:text-black"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-label={td(lang, "next")}
                      onClick={() => step(1)}
                      className="bg-gray-light text-gray grid size-10 place-content-center rounded-full ring-[1.5px] ring-black/5 transition ring-inset hover:text-black"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
            </SpotlightCard>

            <div className="mt-6 flex items-center justify-between gap-4 flex-wrap">
              <span className="text-sm text-gray">
                {active + 1} / {items.length} · <CountUp to={avg} decimals={1} suffix="★" durationMs={1100} />
              </span>
              <Link href={`/${lang}/account#review`} className="btn btn-outline !text-sm">
                <span>{ta(lang, "review_cta")}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="arrow-spin rtl:-scale-x-100">
                  <path d="M13 5H19V11" />
                  <path d="M19 5L5 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

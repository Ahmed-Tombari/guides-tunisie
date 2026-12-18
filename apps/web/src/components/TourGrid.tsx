"use client";
import { useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import { SpotlightCard } from "./motion/react-bits";

export default function TourGrid({
  lang,
  items,
  showHeader = false,
  avgRating = 4.9,
}: {
  lang: Locale;
  items: any[];
  showHeader?: boolean;
  avgRating?: number;
}) {
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  function heading() {
    if (lang === "en") {
      return (
        <>
          Discover <span className="font-playfair italic">trips</span> tailored to how you{" "}
          <span className="font-playfair italic">love to travel.</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Entdecken Sie <span className="font-playfair italic">Touren</span>, die zu Ihrer{" "}
          <span className="font-playfair italic">Reiseart passen.</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Découvrez des <span className="font-playfair italic">circuits</span> pensés selon{" "}
          <span className="font-playfair italic">vos envies.</span>
        </>
      );
    }
    return td(lang, "tours_h2");
  }

  return (
    <div>
      {showHeader && (
        <Reveal>
          <div className="mx-auto mb-10 w-full max-w-2xl space-y-4 text-center lg:mb-12">
            <span className="tag">{td(lang, "nav_tours")}</span>
            <h2 className="w-full text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
              {heading()}
            </h2>
          </div>
        </Reveal>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {items.map((t, idx) => {
          const destName = t.destinationRef?.name?.[lang] || t.destinationRef?.name?.fr || t.destination;
          const isLiked = !!liked[t.id];
          return (
            <Reveal key={t.id} delay={idx * 80} className="h-full">
              <SpotlightCard
                spotlightColor="rgba(0, 117, 149, 0.11)"
                className="border-gray-light shadow-3xl hover:shadow-4xl h-full rounded-3xl border bg-white transition duration-300"
              >
              <article className="flex h-full flex-col gap-4 p-4 xl:gap-5">
                <div className="group relative h-60 overflow-hidden rounded-2xl xl:h-72">
                  <Link href={href("tours", lang, t)} className="absolute inset-0 z-[1]" aria-label={t.title?.[lang] ?? ""} />
                  <img
                    src={t.image}
                    alt={t.title?.[lang] ?? ""}
                    loading="lazy"
                    className="h-full w-full object-cover duration-300 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    aria-pressed={isLiked}
                    aria-label="Save tour"
                    onClick={() => setLiked((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                    className="group/like text-primary absolute top-4 start-3 z-[2] grid size-8 place-content-center rounded-full bg-white shadow-sm"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill={isLiked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="duration-300 group-hover/like:scale-110"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                  {destName && (
                    <span className="absolute top-4 end-3 z-[2] rounded-full bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-black shadow-sm">
                      {destName}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-4 xl:gap-5">
                  <div className="grow space-y-4">
                    <div className="space-y-2">
                      <span className="text-green bg-green/10 inline-block rounded-full px-3.5 py-1 text-xs sm:text-sm font-semibold">
                        {t.duration}
                      </span>

                      <div className="flex items-start justify-between gap-3">
                        <h3 className="block text-xl font-medium text-black transition hover:opacity-75 lg:text-2xl/tight">
                          <Link href={href("tours", lang, t)} className="line-clamp-2">
                            {t.title?.[lang]}
                          </Link>
                        </h3>
                        <span className="bg-gray-light mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium text-black ring-1 ring-black/5 ring-inset">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="#ffd230" stroke="#ffd230" aria-hidden="true">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                          {avgRating.toFixed(1)}
                        </span>
                      </div>

                      <p className="font-semibold text-black text-lg lg:text-xl">
                        {td(lang, "from")} {t.currency === "EUR" ? "€" : `${t.currency} `}{t.price}
                      </p>
                    </div>

                    <div className="space-y-2 text-sm lg:text-base text-gray-dark">
                      {t.summary?.[lang] && (
                        <div className="flex items-start gap-2.5">
                          <span className="bg-gray mt-1 grid size-4 shrink-0 place-content-center rounded-full text-white">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                          <p className="line-clamp-2">{t.summary?.[lang]}</p>
                        </div>
                      )}
                      {destName && (
                        <div className="flex items-start gap-2.5">
                          <span className="bg-gray mt-1 grid size-4 shrink-0 place-content-center rounded-full text-white">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                          <p>{destName}</p>
                        </div>
                      )}
                      <div className="flex items-start gap-2.5">
                        <span className="bg-gray mt-1 grid size-4 shrink-0 place-content-center rounded-full text-white">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                        <p>{td(lang, "group")}: {t.groupSize}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-light">
                    <Link
                      href={href("tours", lang, t)}
                      className="group/detail text-primary inline-flex items-center gap-2 font-medium transition hover:opacity-80 lg:text-base"
                    >
                      <span>{td(lang, "view_details")}</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="w-0 overflow-hidden transition-all duration-300 group-hover/detail:w-5 rtl:rotate-180"
                      >
                        <path d="M5 12h14M13 5l7 7-7 7" />
                      </svg>
                    </Link>

                    <a href={`/${lang}#contact`} className="btn btn-primary !py-2 !px-4 !text-sm">
                      {td(lang, "book_call")}
                    </a>
                  </div>
                </div>
              </article>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

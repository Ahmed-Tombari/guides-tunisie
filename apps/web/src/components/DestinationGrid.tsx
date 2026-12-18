"use client";
import { useRef } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import { Magnet, ShinyText } from "./motion/react-bits";

export default function DestinationGrid({
  lang,
  items,
}: {
  lang: Locale;
  items: any[];
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  function heading() {
    if (lang === "en") {
      return (
        <>
          Explore <span className="font-playfair italic">iconic</span> places
          <span className="block">
            that inspire <span className="font-playfair italic">wanderlust across Tunisia.</span>
          </span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Entdecken Sie <span className="font-playfair italic">legendäre</span> Orte,
          <span className="block">
            die <span className="font-playfair italic">Fernweh in Tunesien</span> wecken.
          </span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Explorez des lieux <span className="font-playfair italic">iconiques</span>
          <span className="block">
            au cœur de la <span className="font-playfair italic">Tunisie authentique.</span>
          </span>
        </>
      );
    }
    return td(lang, "dest_h2");
  }

  return (
    <section id="destinations" className="bg-blue py-14 lg:py-20">
      <div className="wf-container">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 lg:mb-12">
            <div className="space-y-3 lg:space-y-4">
              <span className="inline-block rounded-full bg-white/20 backdrop-blur-xs px-3.5 py-1.5 text-sm font-medium text-white lg:px-4 lg:py-2 lg:text-base">
                <ShinyText speedSec={4.6}>{td(lang, "nav_dest")}</ShinyText>
              </span>
              <h2 className="max-w-3xl text-2xl font-medium text-white sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
                {heading()}
              </h2>
            </div>

            <div className="ms-auto flex gap-2">
              <Magnet strength={0.28} maxOffset={7}>
                <button
                  type="button"
                  aria-label={td(lang, "prev")}
                  onClick={() => scrollByCard(-1)}
                  className="grid size-11 place-content-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              </Magnet>
              <Magnet strength={0.28} maxOffset={7}>
                <button
                  type="button"
                  aria-label={td(lang, "next")}
                  onClick={() => scrollByCard(1)}
                  className="grid size-11 place-content-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </Magnet>
            </div>
          </div>
        </Reveal>

        <div
          ref={scroller}
          className="scrollbar-hidden flex gap-5 lg:gap-7 overflow-x-auto pb-2 snap-x snap-mandatory"
        >
          {items.map((d) => (
            <article
              key={d.id}
              className="group relative h-[400px] lg:h-[500px] w-[272px] sm:w-[300px] lg:w-[330px] hover:lg:w-[380px] shrink-0 snap-start overflow-hidden rounded-3xl text-white transition-all duration-300"
            >
              <img
                src={d.image}
                alt={d.name?.[lang] ?? ""}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-between">
                <div className="p-4 lg:p-6 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-black/30 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white shadow-lg">
                    <span className="size-2 rounded-full bg-yellow" aria-hidden="true" />
                    {d.region} · {td(lang, "from")} €{d.fromPrice}
                  </span>
                </div>

                <div className="relative z-10 bg-gradient-to-t from-black/85 from-15% via-black/35 to-transparent">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 backdrop-blur-[12px] [mask-image:linear-gradient(transparent,black_45%,black)]"
                  />
                  <div className="relative space-y-3 p-5 pt-8 lg:space-y-4 lg:p-6 lg:pt-12">
                    <h3 className="text-2xl lg:text-[30px]/tight font-medium">
                      {d.name?.[lang]}
                    </h3>
                    <p className="line-clamp-2 text-sm sm:text-base text-white/85">
                      {d.summary?.[lang]}
                    </p>
                    <Link
                      href={href("destinations", lang, d)}
                      className="btn w-full justify-between !bg-white !text-black hover:!bg-white/95"
                    >
                      <span>{td(lang, "discover")}</span>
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
                        className="arrow-spin rtl:-scale-x-100"
                      >
                        <path d="M13 5H19V11" />
                        <path d="M19 5L5 19" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

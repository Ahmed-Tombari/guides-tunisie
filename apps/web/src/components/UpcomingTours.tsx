"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import { Magnet, TiltedCard } from "./motion/react-bits";

const EXTRA_CARDS = [
  {
    id: "up-1",
    image: "/tunisia/port-el-kantaoui-marina.jpg",
    badge: { fr: "Réservation anticipée", en: "Early Bird 10% off", de: "Frühbucher 10 %", ar: "حجز مبكر -10%" },
    badgeTone: "green",
    title: { fr: "Port El Kantaoui & Sousse", en: "Port El Kantaoui & Sousse", de: "Port El Kantaoui & Sousse", ar: "القنطاوي وسوسة" },
    price: 85,
  },
  {
    id: "up-2",
    image: "/tunisia/tozeur-palms.png",
    badge: { fr: "Tendance", en: "Trending Now", de: "Sehr gefragt", ar: "الأكثر طلبًا" },
    badgeTone: "red",
    title: { fr: "Oasis de Tozeur & Tamerza", en: "Tozeur & Mountain Oases", de: "Tozeur & Bergoasen", ar: "توزر والواحات الجبلية" },
    price: 195,
  },
  {
    id: "up-3",
    image: "/tunisia/el-jem-arena.jpg",
    badge: { fr: "Meilleure saison", en: "Best Time to Visit", de: "Beste Reisezeit", ar: "أفضل موسم" },
    badgeTone: "yellow",
    title: { fr: "El Jem & Dougga", en: "El Jem Amphitheatre & Dougga", de: "El Jem & Dougga", ar: "الجم ودقة" },
    price: 110,
  },
];

export default function UpcomingTours({
  lang,
  tours,
}: {
  lang: Locale;
  tours: any[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const cards = [
    ...tours.map((t, i) => ({
      id: t.id,
      href: href("tours", lang, t),
      image: t.image,
      badge: i === 0 ? td(lang, "offer_badge") : t.duration,
      badgeTone: i === 0 ? "green" : "yellow",
      title: t.title?.[lang] || t.title?.fr,
      price: t.price,
      currency: t.currency || "EUR",
    })),
    ...EXTRA_CARDS.map((c) => ({
      id: c.id,
      href: `/${lang}/contact`,
      image: c.image,
      badge: c.badge[lang],
      badgeTone: c.badgeTone,
      title: c.title[lang],
      price: c.price,
      currency: "EUR",
    })),
  ];

  const scrollBy = (dir: -1 | 1) => scroller.current?.scrollBy({ left: dir * 340, behavior: "smooth" });

  function heading() {
    if (lang === "en") {
      return (
        <>
          Where the <span className="font-playfair italic">next adventure begins!</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Wo das <span className="font-playfair italic">nächste Abenteuer beginnt!</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Là où commence <span className="font-playfair italic">votre prochaine aventure</span>
        </>
      );
    }
    return td(lang, "upcoming_h2");
  }

  const badgeCls = (tone: string) =>
    tone === "red"
      ? "text-red bg-red/10"
      : tone === "yellow"
      ? "text-yellow-dark bg-yellow-light"
      : "text-green bg-green/10";

  return (
    <section className="overflow-hidden py-14 lg:py-20 bg-white">
      <div className="wf-container">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 lg:mb-12">
            <div className="space-y-3 lg:space-y-4">
              <span className="tag">{td(lang, "upcoming_tag")}</span>
              <h2 className="max-w-2xl text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
                {heading()}
              </h2>
              <p className="text-gray-dark max-w-xl text-base lg:text-lg">{td(lang, "upcoming_sub")}</p>
            </div>
            <div className="ms-auto flex gap-2">
              <Magnet strength={0.28} maxOffset={6}>
                <button
                  type="button"
                  aria-label={td(lang, "prev")}
                  onClick={() => scrollBy(-1)}
                  className="bg-gray-light text-gray grid size-10 place-content-center rounded-full ring-[1.5px] ring-black/5 transition ring-inset hover:text-black"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              </Magnet>
              <Magnet strength={0.28} maxOffset={6}>
                <button
                  type="button"
                  aria-label={td(lang, "next")}
                  onClick={() => scrollBy(1)}
                  className="bg-gray-light text-gray grid size-10 place-content-center rounded-full ring-[1.5px] ring-black/5 transition ring-inset hover:text-black"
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
          className="scrollbar-hidden -mx-2 flex gap-5 overflow-x-auto px-2 py-3 snap-x snap-mandatory lg:gap-7"
        >
          {cards.map((c) => {
            const isLiked = !!liked[c.id];
            return (
              <div key={c.id} className="w-[280px] sm:w-[310px] lg:w-[340px] shrink-0 snap-start">
              <TiltedCard maxTilt={4.5} scale={1.015} className="rounded-3xl">
              <div
                className="border-gray-light shadow-3xl hover:shadow-4xl group flex h-full w-full flex-col gap-4 rounded-3xl border bg-white p-4 transition"
              >
                <div className="relative h-60 overflow-hidden rounded-2xl lg:h-68">
                  <Link href={c.href} className="absolute inset-0 z-[1] md:hidden" aria-label={c.title} />
                  <div className="absolute inset-0 z-[1] hidden place-content-center bg-black/25 opacity-0 transition group-hover:opacity-100 md:grid">
                    <Link href={c.href} className="btn group/link !bg-white/25 !text-white backdrop-blur-[3px]">
                      <span>{td(lang, "view_details")}</span>
                      <span className="grid size-6 shrink-0 place-content-center rounded-full bg-white text-black duration-300 group-hover/link:rotate-45">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M13 5H19V11" />
                          <path d="M19 5L5 19" />
                        </svg>
                      </span>
                    </Link>
                  </div>
                  <img
                    src={c.image}
                    alt={c.title}
                    loading="lazy"
                    className="h-full w-full object-cover duration-300 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    aria-pressed={isLiked}
                    aria-label="Save tour"
                    onClick={() => setLiked((p) => ({ ...p, [c.id]: !p[c.id] }))}
                    className="group/like text-primary absolute top-3.5 end-3.5 z-[2] grid size-8 place-content-center rounded-full bg-white shadow-sm"
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill={isLiked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-2">
                  <span className={`inline-block rounded-full px-3.5 py-1 text-xs sm:text-sm font-semibold ${badgeCls(c.badgeTone)}`}>
                    {c.badge}
                  </span>
                  <h3 className="text-xl font-medium text-black lg:text-2xl/tight">
                    <Link href={c.href} className="line-clamp-1 transition hover:opacity-75">
                      {c.title}
                    </Link>
                  </h3>
                  <p className="font-medium text-gray-dark text-sm sm:text-base">
                    {td(lang, "from")} {c.currency === "EUR" ? "€" : `${c.currency} `}{c.price} · {td(lang, "per_person")}
                  </p>
                </div>
              </div>
              </TiltedCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

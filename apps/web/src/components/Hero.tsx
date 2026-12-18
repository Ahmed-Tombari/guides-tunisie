"use client";
import { useEffect, useRef, useState } from "react";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ensureGsapPlugins, gsap, prefersReducedMotion, useGSAP } from "./motion/gsapSetup";
import { useSmoothScroll } from "./motion/SmoothScrollProvider";
import { Magnet, ShinyText } from "./motion/react-bits";

const HERO_FALLBACK_SLIDES = [
  { image: "/tunisia/el-jem-aerial.jpg", label: "El Jem" },
  { image: "/tunisia/ksar-ghilane-sunset.jpg", label: "Ksar Ghilane" },
  { image: "/tunisia/port-el-kantaoui-marina.jpg", label: "Port El Kantaoui" },
  { image: "/tunisia/chott-el-djerid-dawn.jpg", label: "Chott el Djerid" },
  { image: "/tunisia/dougga-theatre.jpg", label: "Dougga" },
];

export default function Hero({
  lang,
  profile,
  destinations,
  reviews,
}: {
  lang: Locale;
  profile: any;
  destinations: any[];
  reviews: any[];
}) {
  const preferredSlugs = ["el-jem", "ksar-ghilane", "port-el-kantaoui", "tozeur-chott", "sahara-douz"];
  const orderedDests = [...destinations].sort((a, b) => {
    const ai = preferredSlugs.indexOf(a.slug);
    const bi = preferredSlugs.indexOf(b.slug);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  const slides =
    orderedDests.length > 0
      ? [
          {
            image: "/tunisia/tozeur-chebika-waterfall.jpg",
            label: lang === "ar" ? "توزر والواحة" : lang === "de" ? "Tozeur & Oase" : lang === "en" ? "Tozeur Oasis" : "Oasis de Tozeur",
          },
          ...orderedDests.slice(0, 4).map((d) => ({
            image: d.image,
            label: d.name?.[lang] || d.name?.fr || d.slug,
          })),
        ]
      : HERO_FALLBACK_SLIDES;

  const [slide, setSlide] = useState(0);
  const [fromCity, setFromCity] = useState("Tunis");
  const [selectedDest, setSelectedDest] = useState(destinations[0]?.name?.fr ?? "");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("3-5 Days");
  const [people, setPeople] = useState(2);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 4200);
    return () => window.clearInterval(id);
  }, [slides.length]);

  useEffect(() => {
    if (!selectedDest && destinations[0]?.name?.fr) setSelectedDest(destinations[0].name.fr);
  }, [destinations, selectedDest]);

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  function renderHeadline() {
    if (lang === "en") {
      return (
        <>
          Wander beyond the <span className="font-playfair font-medium italic">ordinary.</span>{" "}
          Discover <span className="font-playfair font-medium italic">Tunisia</span> with{" "}
          <span className="font-playfair font-medium italic">Walid Chabbani.</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Entdecken Sie <span className="font-playfair font-medium italic">Tunesien</span> mit{" "}
          <span className="font-playfair font-medium italic">Walid Chabbani.</span>{" "}
          Reisen voller <span className="font-playfair font-medium italic">Authentizität.</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Découvrez la <span className="font-playfair font-medium italic">Tunisie</span> avec{" "}
          <span className="font-playfair font-medium italic">Walid Chabbani.</span>{" "}
          Voyagez autrement, <span className="font-playfair font-medium italic">sur mesure.</span>
        </>
      );
    }
    return td(lang, "hero_h1");
  }

  const sectionRef = useRef<HTMLElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (prefersReducedMotion()) return;

      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      if (bgParallaxRef.current && sectionRef.current) {
        gsap.to(bgParallaxRef.current, {
          yPercent: 18,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    },
    { scope: sectionRef }
  );

  function handlePlanSubmit(e: React.FormEvent) {
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("gt:prefill", {
        detail: {
          destination: selectedDest,
          date,
          mode: "call",
          people,
          note: `${td(lang, "from_city")}: ${fromCity} · ${td(lang, "trip_duration")}: ${duration} · ${td(lang, "people")}: ${people}`,
        },
      })
    );
    scrollTo("#contact", { offset: -72, duration: 1.1 });
  }

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* Background crossfade slider with GSAP scrubbed parallax */}
      <div ref={bgParallaxRef} className="absolute inset-0 -top-6 -bottom-6" style={{ willChange: "transform" }}>
        {slides.map((s, idx) => (
          <div
            key={`${s.label}-${idx}`}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              idx === slide ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img src={s.image} alt={s.label} className="h-full w-full object-cover" />
            <span className="absolute inset-0 z-[2] bg-gradient-to-b from-[#013248]/55 to-transparent" />
            <span className="absolute inset-0 z-[2] bg-gradient-to-t from-blue via-blue/40 to-blue/15" />
            <div className="relative z-10 h-full wf-container pointer-events-none">
              <div className="vertical-text absolute top-24 left-1/2 -translate-x-1/2 lg:left-auto lg:top-1/2 lg:-right-8 lg:translate-x-0 lg:-translate-y-1/2 bg-gradient-to-b lg:bg-gradient-to-r from-white/90 to-transparent bg-clip-text text-transparent text-3xl sm:text-5xl lg:text-6xl xl:text-[74px] font-medium select-none">
                {s.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Centered Editorial Copy + 5-Field Wayfare Pill Form */}
      <div className="relative z-20 wf-container pt-36 pb-12 sm:pt-44 lg:pt-56 lg:pb-16">
        <div className="hero-stagger text-center mb-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 px-4 py-1.5 text-sm font-medium text-white shadow-sm">
            <ShinyText speedSec={4.5}>
              {td(lang, "hero_tag")}
              {avg ? ` · ${avg.toFixed(1)}★` : ""}
            </ShinyText>
          </span>
        </div>

        <h1 className="hero-stagger mx-auto mb-5 max-w-4xl text-center text-[30px]/tight font-medium text-white sm:text-4xl/tight lg:text-5xl/tight xl:text-[56px]/[1.16]">
          {renderHeadline()}
        </h1>

        <p className="hero-stagger mx-auto mb-8 lg:mb-12 max-w-2xl text-center text-base sm:text-lg text-white/85">
          {profile?.heroLead?.[lang] ?? ""}
        </p>

        <form
          onSubmit={handlePlanSubmit}
          className="hero-stagger relative z-20 flex w-full flex-col gap-5 rounded-2xl bg-white px-5 py-5 shadow-4xl sm:px-8 lg:mx-auto lg:max-w-[1140px] lg:flex-row lg:items-center lg:rounded-full lg:py-4 xl:gap-5"
        >
          <div className="flex grow flex-col gap-4 lg:flex-row lg:items-center lg:gap-4 xl:gap-5">
            {/* From */}
            <div className="w-full space-y-1 lg:w-[130px] shrink-0">
              <label htmlFor="hero-from" className="block text-xs sm:text-sm font-medium text-gray">
                {td(lang, "from_city")}
              </label>
              <select
                id="hero-from"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="w-full bg-transparent text-base lg:text-lg font-medium text-black outline-none cursor-pointer"
              >
                {["Tunis", "Hammamet", "Sousse", "Djerba", "Tozeur"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <span className="block h-px bg-gray-light lg:h-10 lg:w-px shrink-0" aria-hidden="true" />

            {/* To Destination */}
            <div className="w-full space-y-1 lg:min-w-[170px] lg:flex-1">
              <label htmlFor="hero-dest" className="block text-xs sm:text-sm font-medium text-gray">
                {td(lang, "f_dest")}
              </label>
              <select
                id="hero-dest"
                value={selectedDest}
                onChange={(e) => setSelectedDest(e.target.value)}
                className="w-full bg-transparent text-base lg:text-lg font-medium text-black outline-none cursor-pointer"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.name?.fr}>
                    {d.name?.[lang] || d.name?.fr}
                  </option>
                ))}
              </select>
            </div>

            <span className="block h-px bg-gray-light lg:h-10 lg:w-px shrink-0" aria-hidden="true" />

            {/* Departure Date */}
            <div className="w-full space-y-1 lg:w-[160px] shrink-0">
              <label htmlFor="hero-date" className="block text-xs sm:text-sm font-medium text-gray">
                {td(lang, "f_date")}
              </label>
              <input
                id="hero-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent text-base lg:text-lg font-medium text-black outline-none"
              />
            </div>

            <span className="block h-px bg-gray-light lg:h-10 lg:w-px shrink-0" aria-hidden="true" />

            {/* Trip Duration */}
            <div className="w-full space-y-1 lg:w-[135px] shrink-0">
              <label htmlFor="hero-duration" className="block text-xs sm:text-sm font-medium text-gray">
                {td(lang, "trip_duration")}
              </label>
              <select
                id="hero-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-transparent text-base lg:text-lg font-medium text-black outline-none cursor-pointer"
              >
                <option value="1 Day">1 Day</option>
                <option value="2-3 Days">2-3 Days</option>
                <option value="3-5 Days">3-5 Days</option>
                <option value="5+ Days">5+ Days</option>
              </select>
            </div>

            <span className="block h-px bg-gray-light lg:h-10 lg:w-px shrink-0" aria-hidden="true" />

            {/* People counter */}
            <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-start lg:gap-1 shrink-0">
              <span className="block text-xs sm:text-sm font-medium text-gray">{td(lang, "people")}</span>
              <div className="flex items-center gap-2 text-black">
                <button
                  type="button"
                  aria-label="Decrease travelers"
                  onClick={() => setPeople((c) => Math.max(1, c - 1))}
                  className="grid size-7 place-content-center rounded-full bg-gray-light hover:bg-primary/15 hover:text-primary transition"
                >
                  −
                </button>
                <span className="w-6 text-center text-base lg:text-lg font-medium">{people}</span>
                <button
                  type="button"
                  aria-label="Increase travelers"
                  onClick={() => setPeople((c) => Math.min(20, c + 1))}
                  className="grid size-7 place-content-center rounded-full bg-gray-light hover:bg-primary/15 hover:text-primary transition"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <Magnet className="shrink-0 w-full lg:w-auto" strength={0.22} maxOffset={7}>
            <button type="submit" className="btn btn-primary w-full lg:w-auto shrink-0 !px-6 !py-3">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span>{td(lang, "search_btn")}</span>
            </button>
          </Magnet>
        </form>

        {/* Slide indicator dots */}
        {slides.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                aria-label={s.label}
                onClick={() => setSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === slide ? "w-7 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import { BlurText, CountUp, Magnet, ShinyText, SpotlightCard, TiltedCard } from "./motion/react-bits";

interface Chapter {
  id: string;
  image: string;
  objectPosition?: string;
  tag: Record<Locale, string>;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  story: Record<Locale, string>;
  bestTime: Record<Locale, string>;
  price: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: "chebika",
    image: "/tunisia/tozeur-chebika-waterfall.jpg",
    objectPosition: "center center",
    tag: {
      fr: "Oasis de montagne",
      en: "Mountain Oasis",
      de: "Bergoase",
      ar: "واحة جبلية",
    },
    title: {
      fr: "Chebika & Tamerza",
      en: "Chebika & Tamerza",
      de: "Chebika & Tamerza",
      ar: "الشبيكة وتمغزة",
    },
    subtitle: {
      fr: "Cascades turquoise & canyons ocre",
      en: "Turquoise pools & sandstone canyons",
      de: "Türkise Wasserfälle & Schluchten",
      ar: "شلالات فيروزية وأودية جبلية",
    },
    story: {
      fr: "Aux portes de Tozeur, les sources cristallines jaillissent entre les falaises dorées et les palmiers-dattiers — une parenthèse fraîche et spectaculaire en plein désert.",
      en: "Just beyond Tozeur, crystal-clear desert springs spill across sunlit limestone canyons shaded by date palms — an unforgettable oasis contrast.",
      de: "Nahe Tozeur entspringen glasklare Quellen zwischen goldenen Felsen und Palmen — ein beeindruckender Kontrast inmitten der Wüste.",
      ar: "على مقربة من توزر تتدفّق العيون الصافية بين الصخور الذهبية وأشجار النخيل في مشهد ساحر يجمع بين الماء والصحراء.",
    },
    bestTime: {
      fr: "Oct – Avr · Matinée dorée",
      en: "Oct – Apr · Golden morning",
      de: "Okt – Apr · Morgenlicht",
      ar: "أكتوبر – أبريل · صباحًا",
    },
    price: "€145",
  },
  {
    id: "palmeraie",
    image: "/tunisia/tozeur-palms.png",
    objectPosition: "center center",
    tag: {
      fr: "Palmeraie UNESCO",
      en: "Date-Palm Oasis",
      de: "Palmenhain",
      ar: "واحة النخيل",
    },
    title: {
      fr: "Palmeraie de Tozeur",
      en: "Tozeur Palm Groves",
      de: "Palmenoase Tozeur",
      ar: "واحة توزر",
    },
    subtitle: {
      fr: "400 000 palmiers & architecture en briques",
      en: "400,000 palms & geometric brick lanes",
      de: "400.000 Palmen & Ziegelkunst",
      ar: "400 ألف نخلة وعمارة طوبية فريدة",
    },
    story: {
      fr: "Promenez-vous sous les frondes de la célèbre Deglet Nour avant de découvrir les façades en briques géométriques d'Ouled El Hadef et les tapis tissés main.",
      en: "Stroll beneath famous Deglet Nour canopies before stepping into the geometric sand-brick alleyways and woven carpet ateliers of Ouled El Hadef.",
      de: "Spazieren Sie unter Deglet-Nour-Palmen und entdecken Sie die kunstvollen Ziegelfassaden der Altstadt Ouled El Hadef.",
      ar: "تجوّل تحت ظلال نخيل دقلة النور الشهيرة واكتشف أزقّة حي أولاد الهادِف المزدانة بالطوب الهندسي والزرابي التقليدية.",
    },
    bestTime: {
      fr: "Toute l'année · Lumière douce",
      en: "Year-round · Soft shade",
      de: "Ganzjährig · Angenehmer Schatten",
      ar: "طوال السنة · ظلّ هادئ",
    },
    price: "€135",
  },
  {
    id: "chott",
    image: "/tunisia/chott-el-djerid-flag-boat.jpg",
    objectPosition: "center 35%",
    tag: {
      fr: "Lac salé mythique",
      en: "Mirage Salt Lake",
      de: "Salzsee & Fata Morgana",
      ar: "البحيرة المالحة",
    },
    title: {
      fr: "Chott el Djerid",
      en: "Chott el Djerid",
      de: "Chott el Djerid",
      ar: "شط الجريد",
    },
    subtitle: {
      fr: "Miroirs roses & cristaux de sel",
      en: "Pink salt mirrors & endless horizons",
      de: "Rosa Salzspiegel & weite Horizonte",
      ar: "مرايا وردية وبلورات الملح",
    },
    story: {
      fr: "Le plus grand chott d'Afrique du Nord déroule ses reflets rose pâle et ses mirages infinis sur la route mythique reliant Tozeur à Douz et aux dunes du Sahara.",
      en: "North Africa's vastest salt flat glows rose-gold at sunrise, forming the dramatic gateway road linking Tozeur's oases directly to the Sahara dunes.",
      de: "Der größte Salzsee Nordafrikas schimmert im Morgenlicht in Rosétönen und verbindet die Oasen von Tozeur mit den Dünen der Sahara.",
      ar: "يمتدّ أكبر شطّ في شمال أفريقيا بألوانه الوردية وسرابه الساحر على الطريق الرابط بين توزر وكثبان الصحراء.",
    },
    bestTime: {
      fr: "Aube & coucher du soleil",
      en: "Sunrise & golden dusk",
      de: "Sonnenauf- & -untergang",
      ar: "الفجر والغروب",
    },
    price: "€145",
  },
  {
    id: "sahara",
    image: "/tunisia/ksar-ghilane-sunset.jpg",
    objectPosition: "center center",
    tag: {
      fr: "Grand Erg Oriental",
      en: "Sahara Dunes",
      de: "Sahara-Dünen",
      ar: "كثبان الصحراء",
    },
    title: {
      fr: "Douz & Ksar Ghilane",
      en: "Douz & Ksar Ghilane",
      de: "Douz & Ksar Ghilane",
      ar: "دوز وقصر غيلان",
    },
    subtitle: {
      fr: "Méharée dorée & nuit étoilée",
      en: "Camel caravans & starlit desert camp",
      de: "Kamelritte & Nacht unter Sternen",
      ar: "قوافل الجمال ومبيت تحت النجوم",
    },
    story: {
      fr: "Poursuivez l'expérience oasis jusqu'aux dunes sculptées de Ksar Ghilane et Douz : balade à dromadaire, pain mella cuit sous le sable et ciel pur sans pollution lumineuse.",
      en: "Continue from the palm oases straight into golden Sahara ridges: sunset camel rides, bread baked under desert embers, and silent star-filled skies.",
      de: "Setzen Sie die Oasenreise bis in die Dünen von Ksar Ghilane fort: Kamelritt, traditionelles Sandbrot und ein funkelnder Sternenhimmel.",
      ar: "أكمل الرحلة من الواحة إلى كثبان قصر غيلان ودوز: جولة على الجمال وخبز المَلّة وسماء صحراوية صافية.",
    },
    bestTime: {
      fr: "Oct – Avr · Nuit en bivouac",
      en: "Oct – Apr · Overnight camp",
      de: "Okt – Apr · Übernachtung im Camp",
      ar: "أكتوبر – أبريل · ليلة صحراوية",
    },
    price: "€240",
  },
];

const MINI_TILES = [
  {
    image: "/tunisia/tozeur-medina.png",
    label: { fr: "Ouled El Hadef · Briques & Tapis", en: "Ouled El Hadef · Brickwork", de: "Ouled El Hadef · Ziegelkunst", ar: "حي أولاد الهادِف · توزر" },
  },
  {
    image: "/tunisia/chott-el-djerid-salt.jpg",
    label: { fr: "Chott el Djerid · Miroirs de sel", en: "Chott el Djerid · Salt Flats", de: "Chott el Djerid · Salzkrusten", ar: "شط الجريد · الملح الوردي" },
  },
  {
    image: "/tunisia/douz-caravan.jpg",
    label: { fr: "Douz · Caravane du désert", en: "Douz · Camel Caravan", de: "Douz · Kamelkarawane", ar: "دوز · قافلة الصحراء" },
  },
];

const COPY: Record<
  Locale,
  {
    badge: string;
    title: string;
    accent: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stat1Lbl: string;
    stat2Lbl: string;
    stat3Lbl: string;
    from: string;
  }
> = {
  fr: {
    badge: "Focus Région · Sud Tunisien",
    title: "Tozeur,",
    accent: "Sahara & Oasis",
    lead: "Des sources turquoise de Chebika aux miroirs roses du Chott el Djerid jusqu'aux dunes dorées de Ksar Ghilane : notre itinéraire signature entre eau, palmiers et désert.",
    ctaPrimary: "Découvrir le circuit Tozeur",
    ctaSecondary: "Explorer la galerie Sahara",
    stat1Lbl: "Palmiers-dattiers",
    stat2Lbl: "Jours sur mesure",
    stat3Lbl: "Jours de soleil / an",
    from: "À partir de",
  },
  en: {
    badge: "Region Spotlight · Southern Tunisia",
    title: "Tozeur,",
    accent: "Sahara & Oasis",
    lead: "From Chebika's turquoise canyon waterfalls and Tozeur's shaded palm groves to Chott el Djerid's pink salt flats and Ksar Ghilane dunes — our signature desert route.",
    ctaPrimary: "Explore Tozeur Tour",
    ctaSecondary: "View Sahara Gallery",
    stat1Lbl: "Date palms",
    stat2Lbl: "Tailored days",
    stat3Lbl: "Sunny days / yr",
    from: "From",
  },
  de: {
    badge: "Region im Fokus · Südtunesien",
    title: "Tozeur,",
    accent: "Sahara & Oasen",
    lead: "Von den türkisen Wasserfällen von Chebika über die Palmenoasen von Tozeur und den Salzsee Chott el Djerid bis in die Dünen von Ksar Ghilane.",
    ctaPrimary: "Tozeur-Tour entdecken",
    ctaSecondary: "Sahara-Galerie ansehen",
    stat1Lbl: "Dattelpalmen",
    stat2Lbl: "Maßgeschneiderte Tage",
    stat3Lbl: "Sonnentage / Jahr",
    from: "Ab",
  },
  ar: {
    badge: "إضاءة على الجنوب التونسي",
    title: "توزر،",
    accent: "الصحراء والواحات",
    lead: "من شلالات الشبيكة الفيروزية وواحات توزر الخضراء إلى مرايا شط الجريد الوردية وكثبان قصر غيلان الذهبية: مسارنا الأيقوني في قلب الجنوب.",
    ctaPrimary: "اكتشف جولة توزر",
    ctaSecondary: "تصفّح معرض الصحراء",
    stat1Lbl: "نخلة في الواحة",
    stat2Lbl: "أيام مصمَّمة لك",
    stat3Lbl: "يوم مشمس سنويًا",
    from: "ابتداءً من",
  },
};

export default function TozeurSpotlight({
  lang,
  tours = [],
}: {
  lang: Locale;
  tours?: any[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const c = COPY[lang];
  const current = CHAPTERS[activeIdx];

  const tozeurTour = tours.find((t) => t.slug === "tozeur-chott-tamerza");
  const tourLink = tozeurTour ? href("tours", lang, tozeurTour) : href("tours", lang);

  return (
    <section
      id="tozeur-spotlight"
      className="relative overflow-hidden bg-gradient-to-br from-[#002232] via-blue to-[#003b54] py-16 lg:py-24 text-white"
    >
      {/* Ambient warm Sahara + teal Mediterranean spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -end-32 size-[520px] rounded-full bg-yellow/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -start-32 size-[480px] rounded-full bg-primary/35 blur-[120px]"
      />

      <div className="relative z-10 wf-container">
        {/* Top Editorial Header + CountUp Stats */}
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-8 lg:mb-14 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-yellow/35 bg-yellow/15 px-4 py-1.5 text-xs sm:text-sm font-semibold text-yellow backdrop-blur-xs">
                <span className="size-2 rounded-full bg-yellow animate-pulse" aria-hidden="true" />
                <ShinyText speedSec={4.2}>{c.badge}</ShinyText>
              </span>

              <h2 className="text-3xl font-medium sm:text-4xl lg:text-5xl/tight xl:text-[56px]/[1.12] text-white">
                <BlurText text={c.title} stepDelay={60} />{" "}
                <span className="font-playfair italic font-medium text-yellow">
                  <BlurText text={c.accent} delay={120} stepDelay={70} />
                </span>
              </h2>

              <p className="text-base sm:text-lg leading-relaxed text-white/80">
                {c.lead}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-5 sm:gap-8 shrink-0 border-t border-white/15 pt-6 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8">
              <div>
                <dd className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white">
                  <CountUp to={400} suffix="K" durationMs={1400} />
                </dd>
                <dt className="mt-1 text-xs sm:text-sm text-white/70">{c.stat1Lbl}</dt>
              </div>
              <div>
                <dd className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-yellow">
                  <CountUp to={3} suffix="–4" durationMs={1100} />
                </dd>
                <dt className="mt-1 text-xs sm:text-sm text-white/70">{c.stat2Lbl}</dt>
              </div>
              <div>
                <dd className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white">
                  <CountUp to={320} suffix="+" durationMs={1500} />
                </dd>
                <dt className="mt-1 text-xs sm:text-sm text-white/70">{c.stat3Lbl}</dt>
              </div>
            </dl>
          </div>
        </Reveal>

        {/* Main Interactive Bento Showcase */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 items-stretch">
          {/* Large Featured Visual with TiltedCard + Glassmorphism Story Card */}
          <Reveal className="lg:col-span-7">
            <TiltedCard maxTilt={3.5} scale={1.01} className="h-full rounded-3xl">
              <div className="relative h-[420px] sm:h-[480px] lg:h-full lg:min-h-[540px] w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl bg-[#001a26]">
                {CHAPTERS.map((ch, idx) => (
                  <img
                    key={ch.id}
                    src={ch.image}
                    alt={ch.title[lang]}
                    style={{ objectPosition: ch.objectPosition ?? "center center" }}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                      idx === activeIdx
                        ? "opacity-100 scale-100 z-[1]"
                        : "opacity-0 scale-105 z-0 pointer-events-none"
                    }`}
                  />
                ))}

                {/* Editorial vignette */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#001824]/92 via-[#001824]/30 to-[#001824]/25"
                />

                {/* Top floating pills */}
                <div className="absolute top-5 inset-x-5 z-[3] flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-black/40 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-medium text-white">
                    <span className="size-2 rounded-full bg-yellow" aria-hidden="true" />
                    {current.tag[lang]}
                  </span>
                  <span className="rounded-full bg-white/95 px-4 py-1.5 text-xs sm:text-sm font-semibold text-blue shadow-lg">
                    {c.from} {current.price}
                  </span>
                </div>

                {/* Bottom Glass Story Overlay */}
                <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 z-[3] rounded-2xl border border-white/20 bg-white/10 p-5 sm:p-6 backdrop-blur-md">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h3 className="text-2xl sm:text-3xl font-medium text-white">
                      {current.title[lang]}
                    </h3>
                    <span className="text-xs font-medium text-yellow uppercase tracking-wider">
                      {current.bestTime[lang]}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-white/90">
                    {current.story[lang]}
                  </p>
                </div>
              </div>
            </TiltedCard>
          </Reveal>

          {/* Right Interactive Chapter Selector Cards with React Bits SpotlightCard */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            <div className="space-y-3.5">
              {CHAPTERS.map((ch, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <Reveal key={ch.id} delay={idx * 65}>
                    <SpotlightCard
                      spotlightColor={isActive ? "rgba(255, 210, 48, 0.2)" : "rgba(255, 255, 255, 0.14)"}
                      className={`rounded-2xl border transition-all duration-300 ${
                        isActive
                          ? "border-yellow/60 bg-white/15 shadow-xl"
                          : "border-white/12 bg-white/[0.06] hover:bg-white/[0.11] hover:border-white/25"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveIdx(idx)}
                        className="flex w-full items-center gap-4 p-3.5 sm:p-4 text-start"
                      >
                        <div className="relative h-16 w-20 sm:h-[72px] sm:w-24 shrink-0 overflow-hidden rounded-xl bg-black/25">
                          <img
                            src={ch.image}
                            alt=""
                            loading="lazy"
                            style={{ objectPosition: ch.objectPosition ?? "center center" }}
                            className={`h-full w-full object-cover transition-transform duration-500 ${
                              isActive ? "scale-105" : "opacity-85"
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-yellow/90">
                              0{idx + 1} · {ch.tag[lang]}
                            </span>
                            <span
                              className={`h-2 w-2 rounded-full transition-colors ${
                                isActive ? "bg-yellow" : "bg-white/25"
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                          <p className="text-base sm:text-lg font-medium text-white truncate">
                            {ch.title[lang]}
                          </p>
                          <p className="text-xs sm:text-sm text-white/70 line-clamp-1">
                            {ch.subtitle[lang]}
                          </p>
                        </div>
                      </button>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>

            {/* Action CTAs */}
            <Reveal delay={280}>
              <div className="mt-2 flex flex-wrap items-center gap-3 pt-2">
                <Magnet strength={0.24} maxOffset={7}>
                  <Link href={tourLink} className="btn !bg-yellow !text-blue hover:!bg-yellow/90 font-semibold">
                    <span>{c.ctaPrimary}</span>
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="arrow-spin rtl:-scale-x-100"
                    >
                      <path d="M13 5H19V11" />
                      <path d="M19 5L5 19" />
                    </svg>
                  </Link>
                </Magnet>

                <Link
                  href={href("gallery", lang)}
                  className="btn !bg-white/10 !text-white border border-white/25 hover:!bg-white/20"
                >
                  <span>{c.ctaSecondary}</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Bottom 3-photo authentic filmstrip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-6">
          {MINI_TILES.map((tile, idx) => (
            <Reveal key={tile.image} delay={idx * 80}>
              <TiltedCard maxTilt={4} scale={1.02} className="rounded-2xl">
                <div className="group relative h-40 sm:h-44 overflow-hidden rounded-2xl border border-white/15 bg-black/20">
                  <img
                    src={tile.image}
                    alt={tile.label[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  />
                  <span className="absolute bottom-3 start-4 end-4 text-xs sm:text-sm font-medium text-white">
                    {tile.label[lang]}
                  </span>
                </div>
              </TiltedCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

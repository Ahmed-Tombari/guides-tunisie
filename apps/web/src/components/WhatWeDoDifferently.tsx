import { Locale } from "@/types";
import Reveal from "./Reveal";
import { ShinyText, TiltedCard } from "./motion/react-bits";

interface Pillar {
  id: string;
  image: string;
  title: Record<Locale, string>;
  desc: Record<Locale, string>;
  icon: React.ReactNode;
}

const COPY: Record<
  Locale,
  {
    badge: string;
    titleBefore: string;
    titleAccent: string;
    sub: string;
  }
> = {
  fr: {
    badge: "Ce qui nous différencie",
    titleBefore: "Pas un itinéraire",
    titleAccent: " ordinaire",
    sub: "Nous ne croyons pas aux circuits standardisés. Chaque voyage en Tunisie est pensé autour de rencontres sincères, pas de simples arrêts photo.",
  },
  en: {
    badge: "What We Do Differently",
    titleBefore: "Not your average",
    titleAccent: " itinerary",
    sub: "We don't believe in one-size-fits-all travel. Every journey across Tunisia is built around meaningful moments, not just photo stops.",
  },
  de: {
    badge: "Was uns unterscheidet",
    titleBefore: "Keine gewöhnliche",
    titleAccent: " Reiseroute",
    sub: "Wir glauben nicht an Reisen von der Stange. Jede Tour durch Tunesien entsteht rund um echte Begegnungen — nicht nur kurze Fotostopps.",
  },
  ar: {
    badge: "ما يميّز تجربتنا",
    titleBefore: "ليست مجرد جولة",
    titleAccent: " تقليدية",
    sub: "نحن لا نؤمن بالبرامج السياحية المتكرّرة. كل رحلة في تونس تُصمَّم حول لحظات حقيقية وتجارب أصيلة لا مجرّد محطات للتصوير.",
  },
};

const PILLARS: Pillar[] = [
  {
    id: "stay-local",
    image: "/tunisia/matmata-house.jpg",
    title: {
      fr: "Vivre local",
      en: "Stay Local",
      de: "Lokal übernachten",
      ar: "إقامة محلّية أصيلة",
    },
    desc: {
      fr: "Des maisons troglodytes de Matmata aux maisons d'hôtes d'oasis à Tozeur et Douz.",
      en: "From Berber troglodyte homes in Matmata to shaded oasis lodges in Tozeur and Douz.",
      de: "Von Höhlenhäusern in Matmata bis zu gemütlichen Oasenhäusern in Tozeur und Douz.",
      ar: "من البيوت الكهفية الأمازيغية في مطماطة إلى دور الضيافة في واحات توزر ودوز.",
    },
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18h18" />
        <path d="M5 18L10 8l5 10" />
        <path d="M13 18l3-6 3 6" />
        <circle cx="17.5" cy="5.5" r="2" />
      </svg>
    ),
  },
  {
    id: "live-culture",
    image: "/tunisia/tozeur-medina.png",
    title: {
      fr: "Vivre la culture",
      en: "Live Culture",
      de: "Kultur erleben",
      ar: "ثقافة وتقاليد حيّة",
    },
    desc: {
      fr: "Participez aux vrais savoir-faire : tissage, briques d'Ouled El Hadef, souks et festivals sahariens.",
      en: "Step into real craft ateliers, historic medinas, spice souks, and Douz desert festivals — never staged.",
      de: "Echtes Handwerk, historische Medinas, Gewürzmärkte und das Sahara-Festival in Douz — nichts inszeniert.",
      ar: "شارك في الأجواء الحقيقية للأسواق العتيقة والزرابي التقليدية ومهرجان الصحراء في دوز.",
    },
  icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
      </svg>
    ),
  },
  {
    id: "travel-slow",
    image: "/tunisia/tozeur-chebika-waterfall.jpg",
    title: {
      fr: "Voyager lentement",
      en: "Travel Slow",
      de: "Entschleunigt reisen",
      ar: "سفر على مهلك",
    },
    desc: {
      fr: "Pas de course contre la montre : ressentez vraiment Chebika, El Jem, Dougga et le Sahara.",
      en: "We never rush. You absorb Chebika's springs, El Jem's stones, and the Sahara silence deeply.",
      de: "Ohne Hektik erleben Sie die Quellen von Chebika, El Jem und die Stille der Sahara intensiv.",
      ar: "دون استعجال: استمتع بجمال الشبيكة وعظمة الجم وسكون الصحراء بكل عمق.",
    },
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

export default function WhatWeDoDifferently({ lang }: { lang: Locale }) {
  const c = COPY[lang];

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Upper full-bleed deep-teal Tunisia coastal backdrop */}
      <div className="relative pt-16 pb-36 sm:pt-20 sm:pb-44 lg:pt-24 lg:pb-48">
        <img
          src="/tunisia/tabarka-coast.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#00283a]/85 via-[#005975]/72 to-[#007595]/55"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/75 to-transparent"
        />

        <div className="relative z-10 wf-container text-center text-white">
          <Reveal>
            <div className="mx-auto max-w-3xl space-y-4">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs sm:text-sm font-medium backdrop-blur-sm">
                <ShinyText speedSec={4.2}>{c.badge}</ShinyText>
              </span>

              <h2 className="text-3xl font-medium sm:text-4xl lg:text-5xl/tight xl:text-[56px]/[1.12]">
                {c.titleBefore}
                <span className="font-playfair italic font-medium">{c.titleAccent}</span>
              </h2>

              <p className="mx-auto max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-white/90">
                {c.sub}
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 3 Overlapping rounded-3xl Wayfare feature cards */}
      <div className="relative z-20 wf-container -mt-28 sm:-mt-32 lg:-mt-36 pb-14 lg:pb-20">
        <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {PILLARS.map((p, idx) => (
            <Reveal key={p.id} delay={idx * 90} className="h-full">
              <TiltedCard maxTilt={4} scale={1.015} className="rounded-3xl">
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-light bg-white shadow-4xl transition-shadow duration-300 hover:shadow-2xl">
                  <div className="flex flex-1 flex-col items-center px-6 pt-8 pb-6 text-center">
                    <span className="mb-5 grid size-14 place-content-center rounded-full bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                      {p.icon}
                    </span>
                    <h3 className="mb-2.5 text-xl sm:text-2xl font-medium text-black">
                      {p.title[lang]}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-gray-dark max-w-xs">
                      {p.desc[lang]}
                    </p>
                  </div>

                  <div className="px-3 pb-3">
                    <div className="h-48 sm:h-56 overflow-hidden rounded-2xl bg-gray-light">
                      <img
                        src={p.image}
                        alt={p.title[lang]}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </article>
              </TiltedCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

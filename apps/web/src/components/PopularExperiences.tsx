import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import { TiltedCard } from "./motion/react-bits";

interface ExpCard {
  fg: string;
  bg: string;
  title: Record<Locale, string>;
  desc: Record<Locale, string>;
}

const CARDS: ExpCard[] = [
  {
    fg: "/wayfare/popular-experiences1.png",
    bg: "/tunisia/port-el-kantaoui-marina.jpg",
    title: {
      fr: "Côtes & Villages",
      en: "Coast & Villages",
      de: "Küste & Dörfer",
      ar: "السواحل والقرى",
    },
    desc: {
      fr: "Port El Kantaoui, Tabarka, caps méditerranéens et criques émeraude.",
      en: "Port El Kantaoui, Tabarka coral coast, and Mediterranean bays.",
      de: "Port El Kantaoui, Tabarka und entspannte Küstenorte.",
      ar: "مرسى القنطاوي وطبرقة والخلجان المتوسطية والإطلالات البحرية.",
    },
  },
  {
    fg: "/wayfare/popular-experiences2.png",
    bg: "/tunisia/ksar-ghilane-dunes.jpg",
    title: {
      fr: "Aventure Sahara",
      en: "Sahara Adventure",
      de: "Sahara-Abenteuer",
      ar: "مغامرة الصحراء",
    },
    desc: {
      fr: "Dunes de Douz et Ksar Ghilane, méharées et bivouacs étoilés.",
      en: "Douz & Ksar Ghilane dunes, camel treks, and desert camps.",
      de: "Dünen bei Douz & Ksar Ghilane, Kamelritte und Nächte unter Sternen.",
      ar: "كثبان دوز وقصر غيلان وجولات الجمال والمبيت تحت سماء الصحراء.",
    },
  },
  {
    fg: "/wayfare/popular-experiences3.png",
    bg: "/tunisia/tozeur-palms.png",
    title: {
      fr: "Oasis & Famille",
      en: "Oasis & Family",
      de: "Oasen & Familien",
      ar: "الواحات والعائلة",
    },
    desc: {
      fr: "Palmeraie de Tozeur, cascades de Chebika et maisons de Matmata.",
      en: "Tozeur palm groves, Chebika springs, and Matmata troglodyte homes.",
      de: "Palmenhain von Tozeur, Chebika-Quellen und Höhlenhäuser in Matmata.",
      ar: "واحة توزر وشلالات الشبيكة والبيوت الكهفية في مطماطة.",
    },
  },
  {
    fg: "/wayfare/popular-experiences4.png",
    bg: "/tunisia/el-jem-arena.jpg",
    title: {
      fr: "Histoire & UNESCO",
      en: "Ancient Heritage",
      de: "Antike & UNESCO",
      ar: "التراث والتاريخ",
    },
    desc: {
      fr: "El Jem, Dougga, Carthage, Kairouan et Thuburbo Majus.",
      en: "El Jem, Dougga, Carthage, Kairouan and Thuburbo Majus.",
      de: "El Jem, Dougga, Karthago, Kairouan und Thuburbo Majus.",
      ar: "الجم ودقة وقرطاج والقيروان وتوبوربو ماجوس.",
    },
  },
  {
    fg: "/wayfare/popular-experiences5.png",
    bg: "/tunisia/tozeur-medina.png",
    title: {
      fr: "Saveurs & Artisanat",
      en: "Souks & Flavours",
      de: "Souks & Kulinarik",
      ar: "الأسواق والمذاق",
    },
    desc: {
      fr: "Médina de Tunis, briques d'Ouled El Hadef, tapis et rencontres.",
      en: "Medina tastings, Tozeur brick lanes, spice souks and weaving ateliers.",
      de: "Genusstouren durch die Medina, Ziegelkunst und Teppichhandwerk.",
      ar: "تذوّق الأطباق التونسية والزرابي التقليدية ولقاء الحرفيين.",
    },
  },
];

export default function PopularExperiences({ lang }: { lang: Locale }) {
  function heading() {
    if (lang === "en") {
      return (
        <>
          Browse our <span className="font-playfair italic">top experiences</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Entdecken Sie unsere <span className="font-playfair italic">Top-Erlebnisse</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Parcourez nos <span className="font-playfair italic">meilleures expériences</span>
        </>
      );
    }
    return td(lang, "pop_exp_h2");
  }

  return (
    <section className="bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.1)_0%,rgba(255,255,255,0.1)_100%)] py-14 lg:py-20 overflow-hidden">
      <div className="wf-container">
        <Reveal>
          <div className="mb-10 w-full space-y-4 text-center lg:mb-12">
            <span className="tag">{td(lang, "pop_exp_tag")}</span>
            <h2 className="w-full text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
              {heading()}
            </h2>
          </div>
        </Reveal>

        <div className="scrollbar-hidden -mx-2 flex gap-5 overflow-x-auto px-2 py-4 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible">
          {CARDS.map((c, idx) => (
            <Reveal key={c.fg} delay={idx * 70} className="w-[260px] shrink-0 snap-start lg:w-auto">
              <TiltedCard maxTilt={5.5} scale={1.02} className="rounded-3xl">
                <div className="group border-gray-light shadow-3xl hover:shadow-4xl relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:border-white">
                {/* Hover full-bleed background */}
                <div className="absolute inset-0 z-[1] opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
                  <img src={c.bg} alt="" className="h-full w-full object-cover" />
                  <span className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 via-black/30 to-transparent" />
                </div>

                <h3 className="relative z-[2] p-5 text-center text-2xl font-medium text-black transition-colors duration-300 group-hover:text-white">
                  {c.title[lang]}
                </h3>

                <div className="relative z-0 mx-auto h-44 w-full px-4 lg:h-48">
                  <img
                    src={c.fg}
                    alt={c.title[lang]}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-95"
                  />
                </div>

                <div className="relative z-[2] mt-auto">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-black/65 via-black/30 to-transparent opacity-0 backdrop-blur-[4px] transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="relative space-y-4 p-5">
                    <p className="line-clamp-2 text-sm text-gray-dark transition-colors duration-300 group-hover:text-white">
                      {c.desc[lang]}
                    </p>
                    <Link
                      href={href("tours", lang)}
                      className="btn btn-primary w-full justify-between !text-sm group-hover:!bg-white group-hover:!text-black"
                    >
                      <span>{td(lang, "explore_packages")}</span>
                      <svg
                        width="17"
                        height="17"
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
              </TiltedCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

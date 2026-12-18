"use client";
import { Locale } from "@/types";
import Reveal from "./Reveal";

interface MarqueePhoto {
  src: string;
  label: string;
  wide?: boolean;
}

const ROW_ONE: MarqueePhoto[] = [
  { src: "/tunisia/el-jem-aerial.jpg", label: "El Jem · UNESCO", wide: true },
  { src: "/tunisia/ksar-ghilane-sunset.jpg", label: "Ksar Ghilane" },
  { src: "/tunisia/port-el-kantaoui-marina.jpg", label: "Port El Kantaoui", wide: true },
  { src: "/tunisia/chott-el-djerid-dawn.jpg", label: "Chott el Djerid" },
  { src: "/tunisia/dougga-theatre.jpg", label: "Dougga · UNESCO" },
  { src: "/tunisia/tozeur-palms.png", label: "Tozeur Oasis", wide: true },
];

const ROW_TWO: MarqueePhoto[] = [
  { src: "/tunisia/tozeur-chebika-waterfall.jpg", label: "Chebika · Tozeur" },
  { src: "/tunisia/douz-caravan.jpg", label: "Douz · Sahara", wide: true },
  { src: "/tunisia/thuburbo-majus-columns.jpg", label: "Thuburbo Majus" },
  { src: "/tunisia/tabarka-coast.jpg", label: "Tabarka" },
  { src: "/tunisia/matmata-house.jpg", label: "Matmata" },
  { src: "/tunisia/el-jem-tunnel.jpg", label: "El Jem Galleries", wide: true },
];

const HEADING: Record<Locale, { before: string; accent: string }> = {
  fr: { before: "Récits de ", accent: "nos voyageurs" },
  en: { before: "Stories from ", accent: "the tribe" },
  de: { before: "Geschichten ", accent: "unserer Reisenden" },
  ar: { before: "قصص ", accent: "مسافرينا" },
};

function PhotoCard({ photo }: { photo: MarqueePhoto }) {
  return (
    <figure
      className={`group relative shrink-0 overflow-hidden rounded-2xl sm:rounded-3xl bg-gray-light h-48 sm:h-56 lg:h-64 ${
        photo.wide ? "w-[300px] sm:w-[390px] lg:w-[460px]" : "w-[240px] sm:w-[300px] lg:w-[340px]"
      }`}
    >
      <img
        src={photo.src}
        alt={photo.label}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <span className="rounded-full bg-white/20 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-medium text-white">
          {photo.label}
        </span>
      </figcaption>
    </figure>
  );
}

export default function StoriesMarquee({ lang }: { lang: Locale }) {
  const h = HEADING[lang];

  return (
    <section className="overflow-hidden bg-white py-14 lg:py-20">
      <div className="wf-container mb-8 lg:mb-12 text-center">
        <Reveal>
          <h2 className="text-3xl font-medium text-black sm:text-4xl lg:text-5xl/tight">
            {h.before}
            <span className="font-playfair italic font-medium">{h.accent}</span>
          </h2>
        </Reveal>
      </div>

      {/* Counter-scrolling dual photo tracks (hover pauses smoothly; dir="ltr" locks exact direction) */}
      <div dir="ltr" className="marquee-group space-y-4 sm:space-y-5">
        {/* Row 1: moves RIGHT -> LEFT */}
        <div className="overflow-hidden">
          <div className="marquee-track-rtl gap-4 sm:gap-5 pe-4 sm:pe-5">
            {[...ROW_ONE, ...ROW_ONE].map((photo, idx) => (
              <PhotoCard key={`r1-${photo.src}-${idx}`} photo={photo} />
            ))}
          </div>
        </div>

        {/* Row 2: moves LEFT -> RIGHT */}
        <div className="overflow-hidden">
          <div className="marquee-track-ltr gap-4 sm:gap-5 pe-4 sm:pe-5">
            {[...ROW_TWO, ...ROW_TWO].map((photo, idx) => (
              <PhotoCard key={`r2-${photo.src}-${idx}`} photo={photo} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

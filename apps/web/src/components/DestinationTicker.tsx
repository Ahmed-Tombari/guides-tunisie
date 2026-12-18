"use client";
import { Locale } from "@/types";
import { ScrollVelocity } from "./motion/react-bits";

const FALLBACK_LABELS: Record<Locale, string[]> = {
  fr: ["Sidi Bou Saïd", "Carthage", "Douz & Sahara", "Tozeur", "Kairouan", "Djerba", "El Jem", "Cap Bon"],
  en: ["Sidi Bou Said", "Carthage", "Douz & Sahara", "Tozeur", "Kairouan", "Djerba", "El Jem", "Cap Bon"],
  de: ["Sidi Bou Said", "Karthago", "Douz & Sahara", "Tozeur", "Kairouan", "Djerba", "El Jem", "Cap Bon"],
  ar: ["سيدي بوسعيد", "قرطاج", "دوز والصحراء", "توزر", "القيروان", "جربة", "الجم", "الوطن القبلي"],
};

export default function DestinationTicker({
  lang,
  destinations,
}: {
  lang: Locale;
  destinations: any[];
}) {
  const names =
    destinations.length >= 4
      ? destinations
          .map((d) => d.name?.[lang] || d.name?.fr || d.slug)
          .filter(Boolean)
      : FALLBACK_LABELS[lang];

  return (
    <div
      aria-hidden="true"
      className="border-y border-white/15 bg-gradient-to-r from-blue via-[#00445e] to-blue py-4 lg:py-5 text-white overflow-hidden"
    >
      <ScrollVelocity
        items={names}
        baseSpeed={34}
        direction={1}
        itemClassName="text-lg sm:text-xl lg:text-2xl text-white/90"
      />
    </div>
  );
}

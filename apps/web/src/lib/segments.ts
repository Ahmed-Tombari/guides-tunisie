// Pure data + helpers (kept in sync with apps/web/next.config.mjs redirects & rewrites).
export type Lang = "ar" | "fr" | "en" | "de";

// The URL word for each section, per language (brief §4.4).
export const SEGMENTS = {
  destinations: { fr: "destinations", en: "destinations", de: "reiseziele", ar: "الوجهات" },
  tours: { fr: "circuits", en: "tours", de: "touren", ar: "الجولات" },
  gallery: { fr: "galerie", en: "gallery", de: "galerie", ar: "المعرض" },
} as const;

export type Section = keyof typeof SEGMENTS;

// The folder names in src/app. Translated URLs are mapped onto these by next.config.mjs rewrites.
export const INTERNAL: Record<Section, string> = { destinations: "destinations", tours: "tours", gallery: "gallery" };

// Which section does this URL word belong to, in ANY language? (so /de/circuits/x can be corrected to /de/touren/x)
export function sectionOf(seg: string): Section | null {
  for (const s of Object.keys(SEGMENTS) as Section[])
    for (const l of Object.keys(SEGMENTS[s]) as Lang[]) if (SEGMENTS[s][l] === seg) return s;
  return null;
}

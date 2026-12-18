import { Locale } from "@/types";
import { SEGMENTS, Section } from "./segments";
import { SITE_URL } from "./api";

export { SEGMENTS };
export type { Section };

// Address of an item in a language: its address for that language, else its permanent slug.
export const slugFor = (item: any, lang: Locale): string => (item?.slugs?.[lang] || item?.slug) as string;

export const sectionPath = (section: Section, lang: Locale) => `/${lang}/${SEGMENTS[section][lang]}`;
export const itemPath = (section: Section, lang: Locale, item: any) => `${sectionPath(section, lang)}/${slugFor(item, lang)}`;

// Percent-encode each segment (needed for Arabic) without touching the slashes.
export const encodePath = (p: string) => p.split("/").map((s) => encodeURIComponent(s)).join("/");

export const href = (section: Section, lang: Locale, item?: any) =>
  encodePath(item ? itemPath(section, lang, item) : sectionPath(section, lang));

// Absolute, encoded URL for canonical / hreflang / sitemap.
export const abs = (path: string) => `${SITE_URL}${encodePath(path)}`;

export const safeDecode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

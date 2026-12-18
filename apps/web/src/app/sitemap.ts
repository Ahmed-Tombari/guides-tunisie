import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { LOCALES } from "@/lib/dictionaries";
import { abs, itemPath, sectionPath } from "@/lib/routes";
import { ARTICLES } from "@/lib/articles";
import { Locale } from "@/types";

// Every page, in every language, with its translated address and its language alternates.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [dests, tours] = await Promise.all([api.destinations(), api.tours()]);
  const pages: ((l: Locale) => string)[] = [
    (l) => `/${l}`,
    (l) => sectionPath("destinations", l),
    (l) => `/${l}/experiences`,
    (l) => sectionPath("tours", l),
    (l) => `/${l}/about`,
    (l) => `/${l}/blog`,
    ...ARTICLES.map((a) => (l: Locale) => `/${l}/blog/${a.slug}`),
    (l) => sectionPath("gallery", l),
    (l) => `/${l}/contact`,
    (l) => `/${l}/faqs`,
    ...["privacy", "cookies", "terms"].map((s) => (l: Locale) => `/${l}/legal/${s}`),
    ...dests.map((d) => (l: Locale) => itemPath("destinations", l, d)),
    ...tours.map((t) => (l: Locale) => itemPath("tours", l, t)),
  ];
  return pages.flatMap((path) =>
    LOCALES.map((l) => ({
      url: abs(path(l)),
      alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, abs(path(x))])) },
    }))
  );
}

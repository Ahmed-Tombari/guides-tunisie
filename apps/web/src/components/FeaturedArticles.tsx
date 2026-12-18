import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ARTICLES } from "@/lib/articles";
import Reveal from "./Reveal";

export default function FeaturedArticles({ lang }: { lang: Locale }) {
  function heading() {
    if (lang === "en") {
      return (
        <>
          Featured articles <span className="font-playfair italic">this week</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Empfohlene Artikel <span className="font-playfair italic">diese Woche</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Articles à la une <span className="font-playfair italic">cette semaine</span>
        </>
      );
    }
    return td(lang, "articles_h2");
  }

  return (
    <section className="bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.1)_0%,rgba(255,255,255,0.1)_100%)] py-14 lg:py-20">
      <div className="wf-container">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 lg:mb-12">
            <h2 className="max-w-2xl text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight">
              {heading()}
            </h2>
            <Link href={`/${lang}/blog`} className="btn btn-primary">
              <span>{td(lang, "view_more")}</span>
              <svg
                width="18"
                height="18"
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
        </Reveal>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {ARTICLES.map((a, idx) => (
            <Reveal key={a.slug} delay={idx * 80}>
              <article className="flex gap-4 xl:gap-5 items-start">
                <Link
                  href={`/${lang}/blog/${a.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl md:h-32 md:w-32 bg-gray-light group"
                >
                  <img
                    src={a.image}
                    alt={a.title[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <div className="space-y-2 md:space-y-3">
                  <span className="text-red bg-red/10 inline-block rounded-full px-3 py-1 text-xs font-semibold">
                    {a.category[lang]}
                  </span>
                  <h3 className="text-lg font-medium text-black transition hover:opacity-75 lg:text-xl/snug">
                    <Link href={`/${lang}/blog/${a.slug}`} className="line-clamp-2">
                      {a.title[lang]}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-gray">
                    <span>{a.date}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {a.readMin} {td(lang, "read_min")}
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

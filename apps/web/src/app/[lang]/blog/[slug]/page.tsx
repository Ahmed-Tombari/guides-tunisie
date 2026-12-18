import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { abs } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { ARTICLES } from "@/lib/articles";
import Header from "@/components/Header";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => ARTICLES.map((a) => ({ lang, slug: a.slug })));
}

export function generateMetadata({ params }: { params: { lang: string; slug: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const article = ARTICLES.find((a) => a.slug === params.slug);
  if (!article) return {};
  const lang = params.lang as Locale;
  return {
    title: `${article.title[lang]} — Walid Chabbani`,
    description: article.excerpt[lang],
    alternates: {
      canonical: abs(`/${lang}/blog/${article.slug}`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/blog/${article.slug}`)])),
    },
  };
}

export default function BlogArticlePage({ params }: { params: { lang: string; slug: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const article = ARTICLES.find((a) => a.slug === params.slug);
  if (!article) notFound();

  return (
    <>
      <Header lang={lang} />
      <main id="main" className="grow bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.06)_0%,rgba(255,255,255,0.1)_100%)]">
        <article className="wf-container max-w-4xl py-10 pb-16 space-y-8">
          <Link
            href={`/${lang}/blog`}
            className="inline-flex items-center gap-2 rounded-full border border-gray-light bg-white px-4 py-2 text-sm font-medium text-primary shadow-3xl hover:border-primary"
          >
            <span aria-hidden="true" className="rtl:rotate-180">←</span>
            <span>{td(lang, "nav_blog")}</span>
          </Link>

          <div className="space-y-4">
            <span className="text-red bg-red/10 inline-block rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold">
              {article.category[lang]}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl/tight font-medium text-black">
              {article.title[lang]}
            </h1>
            <p className="text-sm font-semibold text-gray">
              {article.date} · {article.readMin} {td(lang, "read_min")}
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-gray-light bg-white p-3 shadow-4xl">
            <img
              src={article.image}
              alt={article.title[lang]}
              className="w-full h-[300px] sm:h-[420px] object-cover rounded-2xl"
            />
          </div>

          {article.facts.length > 0 && (
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {article.facts.map((f) => (
                <div key={f.value + f.label.en} className="rounded-2xl border border-gray-light bg-white p-4 shadow-3xl">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                    {f.label[lang]}
                  </dt>
                  <dd className="text-lg font-semibold text-black">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="rounded-3xl border border-gray-light bg-white p-6 sm:p-10 shadow-3xl space-y-5 text-base sm:text-lg leading-relaxed text-gray-dark">
            <p className="font-medium text-black text-lg sm:text-xl">{article.excerpt[lang]}</p>
            {article.body[lang].map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            {article.sources.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-light">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                  {lang === "fr" ? "Sources & références" : lang === "de" ? "Quellen & Referenzen" : lang === "ar" ? "المصادر والمراجع" : "Sources & References"}
                </h2>
                <ul className="flex flex-wrap gap-2.5">
                  {article.sources.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-primary hover:bg-primary hover:text-white transition-colors"
                      >
                        <span>{s.label}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

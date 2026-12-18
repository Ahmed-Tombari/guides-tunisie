import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { abs, href } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { ARTICLES } from "@/lib/articles";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_blog")} — Walid Chabbani`,
    description: td(lang, "blog_sub"),
    alternates: {
      canonical: abs(`/${lang}/blog`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/blog`)])),
    },
  };
}

export default function BlogPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [lead, ...rest] = ARTICLES;

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_blog")}
          title={td(lang, "articles_h2")}
          subtitle={td(lang, "blog_sub")}
          image="/tunisia/el-jem-aerial.jpg"
        />

        <section className="py-14 lg:py-20 bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.08)_0%,rgba(255,255,255,0.1)_100%)]">
          <div className="wf-container space-y-12">
            {/* Featured Lead Article */}
            {lead && (
              <Reveal>
                <article className="grid lg:grid-cols-12 gap-8 items-center rounded-3xl border border-gray-light bg-white p-5 sm:p-8 shadow-4xl">
                  <Link href={`/${lang}/blog/${lead.slug}`} className="lg:col-span-6 h-72 sm:h-96 overflow-hidden rounded-2xl block group">
                    <img
                      src={lead.image}
                      alt={lead.title[lang]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="lg:col-span-6 space-y-4">
                    <span className="text-red bg-red/10 inline-block rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold">
                      {lead.category[lang]}
                    </span>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-black leading-tight">
                      <Link href={`/${lang}/blog/${lead.slug}`} className="hover:text-primary transition-colors">
                        {lead.title[lang]}
                      </Link>
                    </h2>
                    <p className="text-gray-dark text-base lg:text-lg leading-relaxed">{lead.excerpt[lang]}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-gray pt-2">
                      <span>{lead.date}</span>
                      <span>· {lead.readMin} {td(lang, "read_min")}</span>
                    </div>
                    <div className="pt-2">
                      <Link href={`/${lang}/blog/${lead.slug}`} className="btn btn-primary">
                        <span>{td(lang, "view_details")}</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="arrow-spin rtl:-scale-x-100">
                          <path d="M13 5H19V11" />
                          <path d="M19 5L5 19" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            )}

            {/* Article Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {rest.map((a, idx) => (
                <Reveal key={a.slug} delay={idx * 70}>
                  <article className="card h-full p-4 flex flex-col gap-4">
                    <Link href={`/${lang}/blog/${a.slug}`} className="h-56 overflow-hidden rounded-2xl block group">
                      <img
                        src={a.image}
                        alt={a.title[lang]}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                    <div className="flex-1 flex flex-col space-y-3">
                      <span className="text-red bg-red/10 w-fit rounded-full px-3 py-1 text-xs font-semibold">
                        {a.category[lang]}
                      </span>
                      <h3 className="text-xl font-medium text-black leading-snug">
                        <Link href={`/${lang}/blog/${a.slug}`} className="hover:text-primary transition-colors">
                          {a.title[lang]}
                        </Link>
                      </h3>
                      <p className="text-sm text-gray-dark flex-1">{a.excerpt[lang]}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-light text-xs font-semibold text-gray">
                        <span>{a.date}</span>
                        <span>{a.readMin} {td(lang, "read_min")}</span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <div className="text-center pt-4">
              <Link href={href("gallery", lang)} className="btn btn-outline">
                {td(lang, "gallery_all")}
              </Link>
            </div>
          </div>
        </section>

        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

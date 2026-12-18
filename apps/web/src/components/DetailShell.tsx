import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import Header from "./Header";
import Footer from "./Footer";

export default function DetailShell({
  lang, image, alt, title, intro, facts, body, ctaLabel, children,
}: {
  lang: Locale; image: string; alt: string; title: string; intro: string;
  facts: [string, string][]; body?: string; ctaLabel: string; children?: React.ReactNode;
}) {
  return (
    <>
      <Header lang={lang} />
      <main id="main" className="grow bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.08)_0%,rgba(255,255,255,0.1)_100%)]">
        <div className="wf-container max-w-5xl pt-8">
          <Link
            href={`/${lang}`}
            className="inline-flex items-center gap-2 rounded-full border border-gray-light bg-white px-4 py-2 text-sm font-medium text-primary shadow-3xl transition hover:border-primary"
          >
            <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span>
            <span>{td(lang, "back")}</span>
          </Link>
        </div>

        <article className="wf-container max-w-5xl py-8 pb-16">
          <div className="animate-hero-1 relative overflow-hidden rounded-3xl border border-gray-light bg-white p-3 shadow-4xl mb-10">
            <img src={image} alt={alt} className="w-full h-[320px] sm:h-[440px] object-cover rounded-2xl" />
          </div>

          <h1 className="animate-hero-1 text-3xl sm:text-4xl lg:text-5xl/tight font-medium text-black mb-4">{title}</h1>
          <p className="animate-hero-2 text-lg text-gray-dark max-w-3xl leading-relaxed mb-8">{intro}</p>

          <dl className="animate-hero-3 grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-white border border-gray-light rounded-2xl p-4 shadow-3xl">
                <dt className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">{k}</dt>
                <dd className="text-lg font-semibold text-black">{v}</dd>
              </div>
            ))}
          </dl>

          {body && (
            <div className="bg-white border border-gray-light rounded-3xl p-6 sm:p-8 shadow-3xl max-w-3xl mb-10 space-y-4">
              {body.split(/\n\n+/).map((para, i) => (
                <p key={i} className="text-base sm:text-lg leading-relaxed text-gray-dark">
                  {para}
                </p>
              ))}
            </div>
          )}

          <p className="text-sm text-gray mb-5">{td(lang, "price_note")}</p>
          <Link href={`/${lang}#contact`} className="btn btn-primary">
            <span>{ctaLabel}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="arrow-spin rtl:-scale-x-100">
              <path d="M13 5H19V11" />
              <path d="M19 5L5 19" />
            </svg>
          </Link>
          {children}
        </article>
      </main>
      <Footer lang={lang} />
    </>
  );
}

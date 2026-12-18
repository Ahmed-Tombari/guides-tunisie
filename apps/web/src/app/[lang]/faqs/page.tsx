import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { abs } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { faqsFor } from "@/lib/faqs";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import FaqAccordion from "@/components/FaqAccordion";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "faq_h2")} — Walid Chabbani`,
    description: td(lang, "faq_sub"),
    alternates: {
      canonical: abs(`/${lang}/faqs`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/faqs`)])),
    },
  };
}

export default function FaqsPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "faq_tag")}
          title={td(lang, "faq_h2")}
          subtitle={td(lang, "faq_sub")}
          image="/wayfare/hero-banner1.jpg"
        />
        <FaqAccordion lang={lang} items={faqsFor(lang)} showSidebar={false} />
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

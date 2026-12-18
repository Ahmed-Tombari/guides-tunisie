import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs, sectionPath } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import GalleryGrid from "@/components/GalleryGrid";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  return {
    title: `${td(params.lang, "gallery_h2")} — Walid Chabbani`,
    description: td(params.lang, "gallery_page_sub"),
    alternates: {
      canonical: abs(sectionPath("gallery", params.lang)),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(sectionPath("gallery", l))])),
    },
  };
}

export default async function GalleryPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const items = await api.gallery();
  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_gallery")}
          title={td(lang, "gallery_h2")}
          subtitle={td(lang, "gallery_page_sub")}
          image={items[0]?.url ?? "/wayfare/hero-banner1.jpg"}
        />
        <section className="py-14 lg:py-20 bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.08)_0%,rgba(255,255,255,0.1)_100%)]">
          <div className="wf-container">
            <GalleryGrid lang={lang} items={items} />
          </div>
        </section>
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

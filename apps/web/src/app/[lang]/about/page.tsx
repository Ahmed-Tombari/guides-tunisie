import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import About from "@/components/About";
import WhatWeDoDifferently from "@/components/WhatWeDoDifferently";
import StoriesMarquee from "@/components/StoriesMarquee";
import Reviews from "@/components/Reviews";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_about")} — Walid Chabbani`,
    description: td(lang, "about_page_sub"),
    alternates: {
      canonical: abs(`/${lang}/about`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/about`)])),
    },
  };
}

export default async function AboutPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [profile, reviews, gallery] = await Promise.all([api.profile(), api.reviews(), api.gallery()]);
  const avgRating = reviews.length
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : null;

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_about")}
          title={td(lang, "about_h2")}
          subtitle={td(lang, "about_page_sub")}
          image="/tunisia/douz-caravan.jpg"
        />
        <About lang={lang} profile={profile} reviewsCount={reviews.length} avgRating={avgRating} />
        <WhatWeDoDifferently lang={lang} />
        <StoriesMarquee lang={lang} />
        <Reviews lang={lang} items={reviews} photos={gallery} />
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

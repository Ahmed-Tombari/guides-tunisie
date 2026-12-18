import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs, sectionPath } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import ToursBrowser from "@/components/ToursBrowser";
import OfferBanner from "@/components/OfferBanner";
import UpcomingTours from "@/components/UpcomingTours";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_tours")} — Walid Chabbani`,
    description: td(lang, "tours_page_sub"),
    alternates: {
      canonical: abs(sectionPath("tours", lang)),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(sectionPath("tours", l))])),
    },
  };
}

export default async function ToursPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [tours, destinations, reviews] = await Promise.all([api.tours(), api.destinations(), api.reviews()]);
  const avgRating = reviews.length
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : 4.9;

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_tours")}
          title={td(lang, "tours_h2")}
          subtitle={td(lang, "tours_page_sub")}
          image={tours[0]?.image ?? "/wayfare/hero-banner1.jpg"}
        />
        <ToursBrowser lang={lang} tours={tours} destinations={destinations} avgRating={avgRating} />
        <OfferBanner lang={lang} />
        <UpcomingTours lang={lang} tours={tours} />
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

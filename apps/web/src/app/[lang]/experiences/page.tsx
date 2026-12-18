import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import PopularExperiences from "@/components/PopularExperiences";
import ExperiencesTable from "@/components/ExperiencesTable";
import OfferBanner from "@/components/OfferBanner";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_exp")} — Walid Chabbani`,
    description: td(lang, "exp_sub"),
    alternates: {
      canonical: abs(`/${lang}/experiences`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/experiences`)])),
    },
  };
}

export default async function ExperiencesPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [profile, tours] = await Promise.all([api.profile(), api.tours()]);

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "exp_tag")}
          title={td(lang, "exp_h2")}
          subtitle={td(lang, "exp_sub")}
          image={tours[1]?.image ?? "/wayfare/hero-banner2.jpg"}
        />
        <PopularExperiences lang={lang} />
        <ExperiencesTable lang={lang} tours={tours} profile={profile} />
        <OfferBanner lang={lang} />
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs, sectionPath } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import DestinationsBrowser from "@/components/DestinationsBrowser";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_dest")} — Walid Chabbani`,
    description: td(lang, "dest_page_sub"),
    alternates: {
      canonical: abs(sectionPath("destinations", lang)),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(sectionPath("destinations", l))])),
    },
  };
}

export default async function DestinationsPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [destinations, tours] = await Promise.all([api.destinations(), api.tours()]);

  const tourCounts: Record<string, number> = {};
  for (const t of tours) {
    if (t.destinationId) tourCounts[t.destinationId] = (tourCounts[t.destinationId] ?? 0) + 1;
  }

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_dest")}
          title={td(lang, "dest_h2")}
          subtitle={td(lang, "dest_page_sub")}
          image={destinations[0]?.image ?? "/wayfare/hero-banner1.jpg"}
        />
        <DestinationsBrowser lang={lang} items={destinations} tourCounts={tourCounts} />
        <CtaBanner lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

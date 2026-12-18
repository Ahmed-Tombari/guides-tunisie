import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { abs } from "@/lib/routes";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { faqsFor } from "@/lib/faqs";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  return {
    title: `${td(lang, "nav_contact")} — Walid Chabbani`,
    description: td(lang, "contact_page_sub"),
    alternates: {
      canonical: abs(`/${lang}/contact`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(`/${l}/contact`)])),
    },
  };
}

export default async function ContactPage({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [profile, destinations] = await Promise.all([api.profile(), api.destinations()]);

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <PageHero
          lang={lang}
          badge={td(lang, "nav_contact")}
          title={td(lang, "contact_h2")}
          subtitle={td(lang, "contact_page_sub")}
          image="/wayfare/contact-img.jpg"
        />
        <ContactForm lang={lang} destinations={destinations} profile={profile} />
        <FaqAccordion lang={lang} items={faqsFor(lang)} limit={3} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

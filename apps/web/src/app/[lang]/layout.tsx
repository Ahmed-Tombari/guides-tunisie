import "../globals.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "@fontsource-variable/noto-sans-arabic";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { isLocale, isRTL, LOCALES } from "@/lib/dictionaries";
import { SITE_URL } from "@/lib/api";
import ConsentBanner from "@/components/ConsentBanner";
import Analytics from "@/components/Analytics";
import SmoothScrollProvider from "@/components/motion/SmoothScrollProvider";

const META: Record<Locale, { title: string; description: string }> = {
  fr: { title: "Walid Chabbani — Guide touristique en Tunisie", description: "Votre guide personnel pour une Tunisie authentique. Circuits privés en arabe, français, anglais et allemand." },
  en: { title: "Walid Chabbani — Tourist guide in Tunisia", description: "Your personal guide to authentic Tunisia. Private tours in Arabic, French, English and German." },
  de: { title: "Walid Chabbani — Reiseführer in Tunesien", description: "Ihr persönlicher Reiseführer für das authentische Tunesien. Private Touren auf Arabisch, Französisch, Englisch und Deutsch." },
  ar: { title: "وليد الشباني — دليل سياحي في تونس", description: "دليلك الشخصي لاكتشاف تونس الأصيلة. جولات خاصة بالعربية والفرنسية والإنجليزية والألمانية." },
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLocale(params.lang)) return {};
  const m = META[params.lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: m.title,
    description: m.description,
    openGraph: { type: "website", siteName: "Walid Chabbani", title: m.title, description: m.description, locale: params.lang },
    twitter: { card: "summary_large_image" },
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
  };
}

export default function LangLayout({ children, params }: { children: React.ReactNode; params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  return (
    <html lang={lang} dir={isRTL(lang) ? "rtl" : "ltr"}>
      <body className={`flex min-h-screen flex-col bg-white text-gray font-normal antialiased ${isRTL(lang) ? "font-ar" : "font-switzer"}`}>
        <SmoothScrollProvider>
          {children}
          <ConsentBanner lang={lang} />
          <Analytics />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}

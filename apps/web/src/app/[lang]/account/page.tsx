import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { isLocale } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AccountClient from "@/components/AccountClient";

// Private pages: never indexed, never statically cached with someone's data.
export const dynamic = "force-dynamic";
export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  return { title: isLocale(params.lang) ? `${ta(params.lang, "account")} — Walid Chabbani` : undefined, robots: { index: false, follow: false } };
}

export default function Page({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  return (
    <>
      <Header lang={lang} />
      <main id="main" className="wf-container py-12 min-h-[60vh] grow">
        <h1 className="text-3xl sm:text-4xl font-medium text-black mb-8 text-center">{ta(lang, "account")}</h1>
        <AccountClient lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

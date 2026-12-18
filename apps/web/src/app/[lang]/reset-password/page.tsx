import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { isLocale } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TokenPage from "@/components/TokenPage";

// Private pages: never indexed, never statically cached with someone's data.
export const dynamic = "force-dynamic";
export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  return { title: isLocale(params.lang) ? `${ta(params.lang, "reset_title")} — Walid Chabbani` : undefined, robots: { index: false, follow: false } };
}

export default function Page({ params, searchParams }: { params: { lang: string }; searchParams?: { token?: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  return (
    <>
      <Header lang={lang} />
      <main id="main" className="max-w-6xl mx-auto px-6 py-12 min-h-[60vh]">
        <h1 className="font-serif text-4xl text-night mb-8 text-center">{ta(lang, "reset_title")}</h1>
        <TokenPage lang={lang} kind="reset" token={searchParams?.token} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

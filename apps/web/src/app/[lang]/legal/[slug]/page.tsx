import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale } from "@/types";
import { SITE_URL } from "@/lib/api";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LegalText from "@/components/LegalText";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
const SLUGS = ["privacy", "cookies", "terms"];

async function load(slug: string) {
  if (!SLUGS.includes(slug)) return null;
  try {
    const res = await fetch(`${API}/legal/${slug}`, { next: { tags: ["legal"], revalidate: 3600 } });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => SLUGS.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: { lang: string; slug: string } }): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const p = await load(params.slug);
  if (!p) return {};
  return {
    title: `${p.title?.[params.lang] || p.title?.fr} — Walid Chabbani`,
    alternates: { canonical: `${SITE_URL}/${params.lang}/legal/${params.slug}`, languages: Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}/${l}/legal/${params.slug}`])) },
  };
}

export default async function LegalPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const p = await load(params.slug);
  if (!p) notFound();
  return (
    <>
      <Header lang={lang} />
      <main id="main" className="max-w-3xl mx-auto px-6 py-12">
        <Link href={`/${lang}`} className="text-sm font-semibold text-blue hover:underline">
          <span aria-hidden className="inline-block rtl:rotate-180">←</span> {td(lang, "back")}
        </Link>
        <h1 className="font-serif text-4xl text-night my-6">{p.title?.[lang] || p.title?.fr}</h1>
        <LegalText text={p.body?.[lang] || p.body?.fr || ""} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

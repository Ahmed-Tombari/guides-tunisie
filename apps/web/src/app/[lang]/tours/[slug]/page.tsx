import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { abs, encodePath, href, itemPath, safeDecode, slugFor } from "@/lib/routes";
import DetailShell from "@/components/DetailShell";

export async function generateStaticParams() {
  const items = await api.tours();
  return LOCALES.flatMap((lang) => items.map((t) => ({ lang, slug: slugFor(t, lang) })));
}

export async function generateMetadata({ params }: { params: { lang: string; slug: string } }): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const t = await api.tour(safeDecode(params.slug));
  if (!t) return {};
  return {
    title: `${t.title?.[params.lang]} — Walid Chabbani`,
    description: t.summary?.[params.lang],
    alternates: {
      canonical: abs(itemPath("tours", params.lang, t)),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(itemPath("tours", l, t))])),
    },
    openGraph: { type: "website", siteName: "Walid Chabbani", title: t.title?.[params.lang], description: t.summary?.[params.lang], images: [t.image] },
  };
}

export default async function TourPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const slug = safeDecode(params.slug).normalize("NFC");
  const t = await api.tour(slug);
  if (!t) notFound();
  if (slug !== slugFor(t, lang).normalize("NFC")) permanentRedirect(encodePath(itemPath("tours", lang, t)));

  const dest = t.destinationRef;
  const destName = dest?.name?.[lang] || dest?.name?.fr || t.destination || "—";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "TouristTrip",
    name: t.title?.[lang], description: t.summary?.[lang], image: t.image,
    offers: { "@type": "Offer", price: t.price, priceCurrency: t.currency },
    provider: { "@type": "Person", name: "Walid Chabbani" },
  };

  return (
    <DetailShell
      lang={lang} image={t.image} alt={t.title?.[lang] ?? ""} title={t.title?.[lang]}
      intro={t.summary?.[lang]} body={t.description?.[lang]} ctaLabel={td(lang, "book_this")}
      facts={[
        [td(lang, "f_dest"), destName], [td(lang, "duration"), t.duration],
        [td(lang, "group"), t.groupSize], [td(lang, "price"), `${td(lang, "from")} ${t.currency === "EUR" ? "€" : t.currency + " "}${t.price}`],
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {dest?.slug && (
        <p className="mt-8">
          <Link href={href("destinations", lang, dest)} className="font-semibold text-blue hover:underline">
            {destName} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
          </Link>
        </p>
      )}
    </DetailShell>
  );
}

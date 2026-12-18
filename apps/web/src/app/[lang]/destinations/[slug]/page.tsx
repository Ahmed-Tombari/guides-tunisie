import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { isLocale, LOCALES, td } from "@/lib/dictionaries";
import { abs, encodePath, itemPath, safeDecode, slugFor } from "@/lib/routes";
import DetailShell from "@/components/DetailShell";
import TourGrid from "@/components/TourGrid";

export async function generateStaticParams() {
  const items = await api.destinations();
  return LOCALES.flatMap((lang) => items.map((d) => ({ lang, slug: slugFor(d, lang) })));
}

export async function generateMetadata({ params }: { params: { lang: string; slug: string } }): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const d = await api.destination(safeDecode(params.slug));
  if (!d) return {};
  return {
    title: `${d.name?.[params.lang]} — Walid Chabbani`,
    description: d.summary?.[params.lang],
    alternates: {
      canonical: abs(itemPath("destinations", params.lang, d)),
      languages: Object.fromEntries(LOCALES.map((l) => [l, abs(itemPath("destinations", l, d))])),
    },
    openGraph: { type: "website", siteName: "Walid Chabbani", title: d.name?.[params.lang], description: d.summary?.[params.lang], images: [d.image] },
  };
}

export default async function DestinationPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const slug = safeDecode(params.slug).normalize("NFC");
  const d = await api.destination(slug);
  if (!d) notFound();
  // One address per language: old or other-language addresses are redirected (permanently) to the right one.
  if (slug !== slugFor(d, lang).normalize("NFC")) permanentRedirect(encodePath(itemPath("destinations", lang, d)));

  const related = (d.tours ?? []).map((t: any) => ({ ...t, destinationRef: { name: d.name, slug: d.slug, slugs: d.slugs } }));
  const jsonLd = { "@context": "https://schema.org", "@type": "TouristDestination", name: d.name?.[lang], description: d.summary?.[lang], image: d.image };

  return (
    <DetailShell
      lang={lang} image={d.image} alt={d.name?.[lang] ?? ""} title={d.name?.[lang]}
      intro={d.summary?.[lang]} body={d.description?.[lang]} ctaLabel={td(lang, "book_call")}
      facts={[[td(lang, "region"), d.region], [td(lang, "price"), `${td(lang, "from")} €${d.fromPrice}`]]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-3xl text-night mb-6">{td(lang, "related")}</h2>
          <TourGrid lang={lang} items={related} />
        </section>
      )}
    </DetailShell>
  );
}

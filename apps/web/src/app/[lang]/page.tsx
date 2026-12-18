import { notFound } from "next/navigation";
import Link from "next/link";
import { Locale } from "@/types";
import { api } from "@/lib/api";
import { isLocale, td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import { faqsFor } from "@/lib/faqs";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import DestinationGrid from "@/components/DestinationGrid";
import DestinationTicker from "@/components/DestinationTicker";
import TozeurSpotlight from "@/components/TozeurSpotlight";
import About from "@/components/About";
import WhatWeDoDifferently from "@/components/WhatWeDoDifferently";
import StoriesMarquee from "@/components/StoriesMarquee";
import PopularExperiences from "@/components/PopularExperiences";
import TourGrid from "@/components/TourGrid";
import OfferBanner from "@/components/OfferBanner";
import UpcomingTours from "@/components/UpcomingTours";
import ExperiencesTable from "@/components/ExperiencesTable";
import GalleryGrid from "@/components/GalleryGrid";
import Reviews from "@/components/Reviews";
import FeaturedArticles from "@/components/FeaturedArticles";
import FaqAccordion from "@/components/FaqAccordion";
import CtaBanner from "@/components/CtaBanner";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export default async function Home({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const [profile, destinations, tours, reviews, gallery] = await Promise.all([
    api.profile(), api.destinations(), api.tours(), api.reviews(), api.gallery(),
  ]);

  const avgRating = reviews.length
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : null;

  return (
    <>
      <Header lang={lang} transparentTop />
      <main id="main" className="grow">
        <Hero lang={lang} profile={profile} destinations={destinations} reviews={reviews} />
        <DestinationGrid lang={lang} items={destinations} />
        <DestinationTicker lang={lang} destinations={destinations} />
        <TozeurSpotlight lang={lang} tours={tours} />
        <About lang={lang} profile={profile} reviewsCount={reviews.length} avgRating={avgRating} />
        <WhatWeDoDifferently lang={lang} />
        <PopularExperiences lang={lang} />

        <section
          id="tours"
          className="py-14 lg:py-20 bg-white"
        >
          <div className="wf-container">
            <TourGrid lang={lang} items={tours} showHeader avgRating={avgRating ?? 4.9} />
          </div>
        </section>

        <OfferBanner lang={lang} />
        <UpcomingTours lang={lang} tours={tours} />
        <ExperiencesTable lang={lang} tours={tours} profile={profile} />

        {gallery.length > 0 && (
          <section id="gallery" className="py-14 lg:py-20 bg-white border-b border-gray-light">
            <div className="wf-container">
              <Reveal>
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4 lg:mb-12">
                  <div className="space-y-3">
                    <span className="tag">{td(lang, "nav_gallery")}</span>
                    <h2 className="text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
                      {td(lang, "gallery_h2")}
                    </h2>
                  </div>
                  <Link href={href("gallery", lang)} className="btn btn-primary">
                    <span>{td(lang, "gallery_all")}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="arrow-spin rtl:-scale-x-100">
                      <path d="M13 5H19V11" />
                      <path d="M19 5L5 19" />
                    </svg>
                  </Link>
                </div>
              </Reveal>
              <GalleryGrid lang={lang} items={gallery.slice(0, 9)} />
            </div>
          </section>
        )}

        <StoriesMarquee lang={lang} />
        <Reviews lang={lang} items={reviews} photos={gallery} />
        <FeaturedArticles lang={lang} />
        <FaqAccordion lang={lang} items={faqsFor(lang)} limit={3} />
        <CtaBanner lang={lang} />
        <ContactForm lang={lang} destinations={destinations} profile={profile} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

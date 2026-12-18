import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";
import { href as sectionHref } from "@/lib/routes";
import CookieSettingsButton from "./CookieSettingsButton";
import ScrollTopButton from "./ScrollTopButton";
import NewsletterForm from "./NewsletterForm";

export default function Footer({ lang }: { lang: Locale }) {
  return (
    <>
      <footer className="after:from-blue after:to-blue/80 relative mt-auto bg-[url('/tunisia/chott-el-djerid-dawn.jpg')] bg-cover bg-center bg-no-repeat text-white after:absolute after:inset-0 after:bg-gradient-to-l sm:after:from-40%">
        <div className="relative z-10 wf-container">
          <div className="flex flex-col justify-between gap-10 border-b border-white/20 pt-12 pb-12 lg:pt-16 xl:flex-row">
            <div className="max-w-xs space-y-4">
              <Link href={`/${lang}`} className="inline-flex items-center gap-2.5 text-2xl font-semibold text-white">
                <span className="grid size-9 place-content-center rounded-xl bg-white text-primary text-base font-bold">W</span>
                <span>
                  Walid <span className="font-playfair italic font-medium">Chabbani</span>
                </span>
              </Link>
              <p className="text-sm leading-relaxed text-white/85">
                {td(lang, "hero_tag")} · FR · AR · EN · DE
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Link
                  href={`/${lang}/contact`}
                  aria-label={td(lang, "nav_contact")}
                  className="grid size-8 place-content-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </Link>
                <Link
                  href={`/${lang}/account`}
                  aria-label={ta(lang, "account")}
                  className="grid size-8 place-content-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:gap-12">
              <div className="space-y-4">
                <h2 className="text-xl font-medium text-white">{td(lang, "nav_home")}</h2>
                <div className="flex flex-col items-start gap-2.5">
                  <Link href={`/${lang}/about`} className="footer-links">{td(lang, "nav_about")}</Link>
                  <Link href={`/${lang}/contact`} className="footer-links">{td(lang, "nav_contact")}</Link>
                  <Link href={`/${lang}/blog`} className="footer-links">{td(lang, "nav_blog")}</Link>
                  <Link href={`/${lang}/faqs`} className="footer-links">{td(lang, "nav_faqs")}</Link>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-medium text-white">{td(lang, "nav_dest")}</h2>
                <div className="flex flex-col items-start gap-2.5">
                  <Link href={sectionHref("destinations", lang)} className="footer-links">{td(lang, "nav_dest")}</Link>
                  <Link href={`/${lang}/experiences`} className="footer-links">{td(lang, "nav_exp")}</Link>
                  <Link href={sectionHref("tours", lang)} className="footer-links">{td(lang, "nav_tours")}</Link>
                  <Link href={sectionHref("gallery", lang)} className="footer-links">{td(lang, "nav_gallery")}</Link>
                </div>
              </div>

              <div className="space-y-4 col-span-2 sm:col-span-1">
                <h2 className="text-xl font-medium text-white">{ta(lang, "account")}</h2>
                <div className="flex flex-col items-start gap-2.5">
                  <Link href={`/${lang}/account`} className="footer-links">{ta(lang, "login")}</Link>
                  <Link href={`/${lang}/legal/privacy`} className="footer-links">{ta(lang, "privacy_link")}</Link>
                  <Link href={`/${lang}/legal/terms`} className="footer-links">{ta(lang, "terms_link")}</Link>
                  <CookieSettingsButton lang={lang} />
                </div>
              </div>
            </div>

            <NewsletterForm lang={lang} />
          </div>

          <div className="flex flex-col-reverse items-center justify-between gap-4 py-7 md:flex-row text-sm sm:text-base text-white/85">
            <div>© {new Date().getFullYear()} Walid Chabbani</div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link href={`/${lang}/legal/terms`} className="footer-links">{ta(lang, "terms_link")}</Link>
              <Link href={`/${lang}/legal/privacy`} className="footer-links">{ta(lang, "privacy_link")}</Link>
              <Link href={`/${lang}/legal/cookies`} className="footer-links">{ta(lang, "cookies_link")}</Link>
            </div>
          </div>
        </div>
      </footer>
      <ScrollTopButton label={td(lang, "scroll_top")} />
    </>
  );
}

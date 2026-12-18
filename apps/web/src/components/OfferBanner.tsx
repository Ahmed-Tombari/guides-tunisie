import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import Reveal from "./Reveal";
import ParallaxLayer from "./motion/ParallaxLayer";
import { Magnet, ShinyText } from "./motion/react-bits";

export default function OfferBanner({ lang }: { lang: Locale }) {
  return (
    <section className="bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.1)_0%,rgba(255,255,255,0.1)_100%)] py-12 lg:py-16">
      <div className="wf-container">
        <Reveal>
          <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-3xl bg-[url('/tunisia/ksar-ghilane-sunset.jpg')] bg-cover bg-center bg-no-repeat px-6 text-white lg:flex-row lg:items-end lg:gap-8 lg:px-14">
            <span className="absolute inset-0 z-0 bg-gradient-to-b from-black/70 via-black/45 to-black/25" aria-hidden="true" />
            <div className="relative z-10 max-w-xl space-y-4 py-10 text-center lg:py-12 lg:text-start xl:space-y-6">
              <div>
                <span className="inline-block rounded-full bg-white/20 backdrop-blur-xs border border-white/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
                  <ShinyText speedSec={3.8}>{td(lang, "offer_badge")}</ShinyText>
                </span>
                <h2 className="text-4xl sm:text-5xl font-bold xl:text-[56px]/tight">
                  {td(lang, "offer_title_1")}
                </h2>
                <h3 className="text-2xl sm:text-3xl xl:text-[38px]/tight font-medium">
                  {td(lang, "offer_title_2")}
                </h3>
              </div>
              <p className="text-base sm:text-lg xl:text-xl text-white/90 leading-relaxed">
                {td(lang, "offer_desc")}
              </p>
              <Magnet strength={0.22} maxOffset={7}>
                <Link href={href("tours", lang)} className="btn">
                  <span>{td(lang, "offer_cta")}</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="arrow-spin rtl:-scale-x-100"
                  >
                    <path d="M13 5H19V11" />
                    <path d="M19 5L5 19" />
                  </svg>
                </Link>
              </Magnet>
            </div>
            <ParallaxLayer yPercent={18} className="relative z-10 w-full max-w-[430px] pb-8 lg:pb-0 lg:py-8">
              <div className="relative mx-auto grid grid-cols-2 items-center px-2">
                <div className="relative -me-4 -rotate-3 overflow-hidden rounded-3xl border-[5px] border-white shadow-2xl aspect-[4/5]">
                  <img
                    src="/tunisia/dougga-theatre.jpg"
                    alt="Théâtre romain de Dougga — UNESCO"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="relative -ms-4 mt-4 rotate-3 overflow-hidden rounded-3xl border-[5px] border-white shadow-2xl aspect-[4/5]">
                  <img
                    src="/tunisia/port-el-kantaoui-marina.jpg"
                    alt="Marina de Port El Kantaoui — Sousse"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="absolute -start-1 bottom-4 z-20 rounded-2xl bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xl border border-white/25">
                  {lang === "fr" ? "6+ Circuits" : lang === "de" ? "6+ Touren" : lang === "ar" ? "6+ جولات" : "6+ Packages"}
                </span>
                <span className="absolute -end-1 top-2 z-20 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue shadow-xl">
                  {lang === "fr" ? "100% Tunisie" : lang === "de" ? "100% Tunesien" : lang === "ar" ? "100% تونس" : "100% Tunisia"}
                </span>
              </div>
            </ParallaxLayer>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

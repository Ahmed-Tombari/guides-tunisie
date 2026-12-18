import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import ParallaxLayer from "./motion/ParallaxLayer";
import { BlurText, ShinyText } from "./motion/react-bits";

export default function PageHero({
  lang,
  badge,
  title,
  accent,
  subtitle,
  image = "/tunisia/el-jem-aerial.jpg",
}: {
  lang: Locale;
  badge: string;
  title: string;
  accent?: string;
  subtitle?: string;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-blue text-white">
      <ParallaxLayer yPercent={16} scale={0.12} className="pointer-events-none absolute -inset-y-8 inset-x-0">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-55"
        />
      </ParallaxLayer>
      <span className="absolute inset-0 bg-gradient-to-b from-[#013248]/75 via-blue/65 to-blue" aria-hidden="true" />

      <div className="relative z-10 wf-container pt-32 pb-14 lg:pt-44 lg:pb-20">
        <div className="animate-hero-1 mb-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/80">
          <Link href={`/${lang}`} className="hover:text-white transition-colors">
            {td(lang, "nav_home")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-white font-medium">{badge}</span>
        </div>

        <span className="animate-hero-1 inline-block rounded-full bg-white/20 backdrop-blur-xs border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-medium text-white mb-4">
          <ShinyText speedSec={4.5}>{badge}</ShinyText>
        </span>

        <h1 className="max-w-4xl text-3xl font-medium sm:text-4xl lg:text-5xl/tight xl:text-[56px]/[1.14]">
          <BlurText text={title} animateOnMount stepDelay={55} />
          {accent && (
            <>
              {" "}
              <BlurText
                text={accent}
                animateOnMount
                delay={180}
                stepDelay={65}
                className="font-playfair font-medium italic"
              />
            </>
          )}
        </h1>

        {subtitle && (
          <p className="animate-hero-3 mt-4 max-w-2xl text-base sm:text-lg text-white/85 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import ParallaxLayer from "./motion/ParallaxLayer";
import { Magnet } from "./motion/react-bits";

export default function CtaBanner({ lang }: { lang: Locale }) {
  function heading() {
    if (lang === "en") {
      return (
        <>
          Let&apos;s Turn <span className="font-playfair italic">Your Dream Trip</span> Into a{" "}
          <span className="font-playfair italic">Real Adventure</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Machen wir Ihre <span className="font-playfair italic">Traumreise</span> zu einem{" "}
          <span className="font-playfair italic">echten Abenteuer</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Transformons <span className="font-playfair italic">votre envie d&apos;évasion</span> en un{" "}
          <span className="font-playfair italic">véritable voyage</span>
        </>
      );
    }
    return td(lang, "cta_h2");
  }

  return (
    <section className="relative overflow-hidden py-16 lg:py-32">
      <ParallaxLayer yPercent={20} scale={0.14} className="pointer-events-none absolute -inset-y-12 inset-x-0">
        <img
          src="/tunisia/el-jem-aerial.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
      </ParallaxLayer>
      <span className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/45" aria-hidden="true" />
      <div className="relative wf-container text-center text-white">
        <div className="mb-8 space-y-4 lg:mb-10">
          <h2 className="mx-auto max-w-4xl text-2xl font-medium sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
            {heading()}
          </h2>
          <p className="mx-auto max-w-2xl text-white/90 text-base lg:text-lg leading-relaxed">
            {td(lang, "cta_desc")}
          </p>
        </div>
        <Magnet strength={0.26} maxOffset={8}>
          <a href="#contact" className="btn">
            <span>{td(lang, "book_call")}</span>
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
          </a>
        </Magnet>
      </div>
    </section>
  );
}

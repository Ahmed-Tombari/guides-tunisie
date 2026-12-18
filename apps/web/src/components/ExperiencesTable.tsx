import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import Reveal from "./Reveal";
import ExperiencesInteractiveRows from "./ExperiencesInteractiveRows";

export default function ExperiencesTable({
  lang,
  tours,
  profile,
}: {
  lang: Locale;
  tours: any[];
  profile: any;
}) {
  if (!tours.length) return null;

  function heading() {
    if (lang === "en") {
      return (
        <>
          Popular <span className="font-playfair italic">travel experience packages</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Beliebte <span className="font-playfair italic">Erlebnis-Reisepakete</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Nos <span className="font-playfair italic">expériences phares</span> en Tunisie
        </>
      );
    }
    return td(lang, "exp_h2");
  }

  return (
    <section className="bg-blue relative overflow-hidden py-14 lg:py-20">
      <img
        src="/wayfare/dot-line.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 start-0 hidden w-24 opacity-50 lg:block xl:w-32"
      />

      <div className="relative wf-container">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 lg:mb-16 xl:flex-row xl:items-end">
            <div className="w-full space-y-4">
              <span className="inline-block rounded-full bg-white/20 px-3.5 py-1.5 text-sm font-medium text-white lg:px-4 lg:py-2 lg:text-base">
                {td(lang, "exp_tag")}
              </span>
              <h2 className="text-2xl font-medium text-white sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
                {heading()}
              </h2>
            </div>
            <p className="w-full max-w-md text-white/85 text-base lg:text-lg leading-relaxed">
              {profile?.heroLead?.[lang] ?? td(lang, "why_3_d")}
            </p>
          </div>
        </Reveal>

        <ExperiencesInteractiveRows lang={lang} tours={tours} />
      </div>
    </section>
  );
}

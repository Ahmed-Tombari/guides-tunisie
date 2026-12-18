import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import Reveal from "./Reveal";
import ParallaxLayer from "./motion/ParallaxLayer";
import { CountUp, SpotlightCard } from "./motion/react-bits";

export default function About({
  lang,
  profile,
  reviewsCount = 0,
  avgRating = null,
}: {
  lang: Locale;
  profile: any;
  reviewsCount?: number;
  avgRating?: number | null;
}) {
  if (!profile) return null;

  function heading() {
    if (lang === "en") {
      return (
        <>
          Tailored <span className="font-playfair italic">journeys</span> with real{" "}
          <span className="font-playfair italic">value</span> and{" "}
          <span className="font-playfair italic">support.</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Maßgeschneiderte <span className="font-playfair italic">Reisen</span> mit echtem{" "}
          <span className="font-playfair italic">Mehrwert</span> &{" "}
          <span className="font-playfair italic">Herz.</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Des voyages <span className="font-playfair italic">sur mesure</span> alliant{" "}
          <span className="font-playfair italic">authenticité</span> et{" "}
          <span className="font-playfair italic">sérénité.</span>
        </>
      );
    }
    return td(lang, "about_h2");
  }

  const features = [
    {
      title: td(lang, "why_1_t"),
      desc: td(lang, "why_1_d"),
      icon: (
        <svg className="size-8 sm:size-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      ),
    },
    {
      title: td(lang, "why_2_t"),
      desc: td(lang, "why_2_d"),
      icon: (
        <svg className="size-8 sm:size-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
          <line x1="9" x2="9" y1="3" y2="18" />
          <line x1="15" x2="15" y1="6" y2="21" />
        </svg>
      ),
    },
    {
      title: td(lang, "why_3_t"),
      desc: td(lang, "why_3_d"),
      icon: (
        <svg className="size-8 sm:size-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
  ];

  const yearsCount = Number(profile?.years ?? 12);
  const langsCount = Number(profile?.languages?.length ?? 4);
  const stats: { node: React.ReactNode; label: string }[] = [
    { node: <CountUp to={yearsCount} suffix="+" durationMs={1200} />, label: td(lang, "years_exp") },
    { node: <CountUp to={langsCount} durationMs={1000} />, label: td(lang, "langs") },
  ];
  if (avgRating) {
    stats.push({
      node: <CountUp to={avgRating} decimals={1} suffix="★" durationMs={1350} />,
      label: `${td(lang, "rating")} (${reviewsCount})`,
    });
  }

  return (
    <section
      id="about"
      className="bg-[url('/wayfare/choose-us-bg.png')] bg-cover bg-center bg-no-repeat py-14 lg:py-20 overflow-hidden"
    >
      <div className="wf-container">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-5 lg:mb-16 xl:flex-row xl:items-end">
            <div className="w-full space-y-4">
              <span className="tag">{td(lang, "why_tag")}</span>
              <h2 className="max-w-xl text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
                {heading()}
              </h2>
            </div>
            <p className="text-gray-dark w-full max-w-xl text-base lg:text-lg leading-relaxed">
              {profile.about?.[lang]}
            </p>
          </div>
        </Reveal>

        <div className="flex flex-col justify-between gap-8 sm:gap-10 lg:flex-row lg:items-center xl:gap-16">
          {/* Left visual: Wayfare cutout travel composition + Walid live credentials overlay */}
          <Reveal className="relative grow lg:max-w-[580px]">
            <div className="relative mx-auto max-w-[560px]">
              <ParallaxLayer yPercent={20} className="pointer-events-none absolute -top-6 start-1/2 w-[540px] max-w-none -translate-x-1/2 opacity-85 lg:-start-4 lg:translate-x-0">
                <img
                  src="/wayfare/map-line.png"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-auto"
                />
              </ParallaxLayer>
              {profile?.photo ? (
                <img
                  src={profile.photo}
                  alt={profile?.fullName ?? "Walid Chabbani"}
                  className="relative z-10 w-full h-auto max-h-[480px] object-contain drop-shadow-xl rounded-3xl"
                />
              ) : (
                <div className="relative z-10 mx-auto grid grid-cols-2 items-center px-2 pt-4 pb-2 sm:px-6">
                  <div className="relative -me-4 sm:-me-6 -rotate-3 overflow-hidden rounded-3xl border-[5px] border-white bg-gray-light shadow-2xl transition-transform duration-500 hover:rotate-0 hover:z-20 aspect-[4/5]">
                    <img
                      src="/tunisia/tozeur-chebika-waterfall.jpg"
                      alt="Oasis de Chebika — Tozeur"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="relative -ms-4 sm:-ms-6 mt-6 rotate-3 overflow-hidden rounded-3xl border-[5px] border-white bg-gray-light shadow-2xl transition-transform duration-500 hover:rotate-0 hover:z-20 aspect-[4/5]">
                    <img
                      src="/tunisia/el-jem-aerial.jpg"
                      alt="Amphithéâtre romain d'El Jem — UNESCO"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
              <div className="relative z-20 -mt-6 mx-3 sm:mx-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-light bg-white/95 backdrop-blur-md px-5 py-3.5 shadow-4xl">
                <div>
                  <p className="font-semibold text-black text-base">{profile.fullName ?? "Walid Chabbani"}</p>
                  <p className="text-xs font-medium text-primary">{profile.title?.[lang]}</p>
                </div>
                <dl className="flex items-center gap-5">
                  {stats.map((s) => (
                    <div key={s.label} className="text-end">
                      <dt className="sr-only">{s.label}</dt>
                      <dd className="text-lg font-bold text-black leading-none">{s.node}</dd>
                      <dd className="text-[11px] text-gray-dark mt-0.5">{s.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Reveal>

          {/* Right stack: 3 Wayfare gray-light cards with React Bits SpotlightCard */}
          <div className="text-gray-dark relative w-full space-y-4 lg:max-w-[580px]">
            {features.map((f, idx) => (
              <Reveal key={f.title} delay={idx * 90}>
                <SpotlightCard
                  spotlightColor="rgba(0, 117, 149, 0.14)"
                  className="bg-gray-light rounded-3xl transition-shadow hover:shadow-4xl border border-transparent hover:border-primary/15"
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6 xl:px-8 xl:py-6">
                    <div className="grid size-16 sm:size-20 shrink-0 place-content-center rounded-2xl bg-black/5 text-black">
                      {f.icon}
                    </div>
                    <div className="space-y-1.5 xl:space-y-2.5">
                      <h3 className="text-lg font-medium text-black lg:text-xl">{f.title}</h3>
                      <p className="text-sm sm:text-base text-gray-dark leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

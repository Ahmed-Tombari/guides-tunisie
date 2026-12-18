"use client";
import { useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { FaqItem } from "@/lib/faqs";
import Reveal from "./Reveal";
import { SpotlightCard } from "./motion/react-bits";

export default function FaqAccordion({
  lang,
  items,
  showSidebar = true,
  limit,
}: {
  lang: Locale;
  items: FaqItem[];
  showSidebar?: boolean;
  limit?: number;
}) {
  const [active, setActive] = useState<number | null>(0);
  const visible = limit ? items.slice(0, limit) : items;

  function heading() {
    if (lang === "en") {
      return (
        <>
          Frequently Asked <span className="font-playfair italic">Questions</span>
        </>
      );
    }
    if (lang === "de") {
      return (
        <>
          Häufig gestellte <span className="font-playfair italic">Fragen</span>
        </>
      );
    }
    if (lang === "fr") {
      return (
        <>
          Questions <span className="font-playfair italic">fréquentes</span>
        </>
      );
    }
    return td(lang, "faq_h2");
  }

  return (
    <section className="py-14 lg:py-20 bg-white">
      <div className={`wf-container ${showSidebar ? "flex flex-col justify-between gap-10 lg:flex-row" : "max-w-4xl"}`}>
        {showSidebar && (
          <Reveal className="space-y-4 lg:space-y-6 lg:max-w-md">
            <span className="tag">{td(lang, "faq_tag")}</span>
            <h2 className="text-2xl font-medium text-black sm:text-3xl lg:text-4xl/tight xl:text-5xl/tight">
              {heading()}
            </h2>
            <p className="text-gray-dark text-base lg:text-lg leading-relaxed">
              {td(lang, "faq_sub")}
            </p>
            <Link href={`/${lang}/faqs`} className="btn btn-primary">
              <span>{td(lang, "faq_more")}</span>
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
          </Reveal>
        )}

        <div className={`w-full space-y-4 ${showSidebar ? "lg:max-w-[680px]" : ""}`}>
          {visible.map((item, idx) => {
            const expanded = active === idx;
            const num = String(idx + 1).padStart(2, "0");
            return (
              <SpotlightCard
                key={item.q}
                spotlightColor={expanded ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 117, 149, 0.1)"}
                className={`border-gray-light shadow-3xl rounded-3xl border-2 transition-colors duration-300 ${
                  expanded ? "bg-primary text-white border-primary" : "bg-white text-black"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setActive(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 lg:p-6 text-start text-base sm:text-lg lg:text-xl font-medium outline-none"
                >
                  <span className="flex items-center gap-3 sm:gap-4">
                    <span
                      className={`text-2xl sm:text-4xl font-semibold shrink-0 transition-colors ${
                        expanded ? "text-white/50" : "text-primary/30"
                      }`}
                    >
                      {num}
                    </span>
                    <span>{item.q}</span>
                  </span>
                  <span
                    className={`grid size-9 shrink-0 place-content-center rounded-full transition-colors ${
                      expanded ? "text-white bg-white/15" : "text-primary bg-primary/10"
                    }`}
                  >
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
                      className={`transition-transform duration-300 ${
                        expanded ? "rotate-0" : "rotate-90"
                      }`}
                    >
                      <path d="M13 5H19V11" />
                      <path d="M19 5L5 19" />
                    </svg>
                  </span>
                </button>
                {expanded && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 ps-14 sm:ps-20">
                    <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-white/90">
                      {item.a}
                    </p>
                  </div>
                )}
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

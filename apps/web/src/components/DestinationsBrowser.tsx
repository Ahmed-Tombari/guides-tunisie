"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";

export default function DestinationsBrowser({
  lang,
  items,
  tourCounts,
}: {
  lang: Locale;
  items: any[];
  tourCounts: Record<string, number>;
}) {
  const [region, setRegion] = useState("ALL");
  const [query, setQuery] = useState("");

  const regions = useMemo(
    () => Array.from(new Set(items.map((d) => d.region).filter(Boolean))) as string[],
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((d) => {
      if (region !== "ALL" && d.region !== region) return false;
      if (!q) return true;
      const hay = `${d.name?.[lang] ?? ""} ${d.summary?.[lang] ?? ""} ${d.region ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, region, query, lang]);

  return (
    <section className="py-14 lg:py-20 bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.08)_0%,rgba(255,255,255,0.1)_100%)]">
      <div className="wf-container space-y-10">
        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-gray-light bg-white p-4 sm:p-5 shadow-3xl">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRegion("ALL")}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                region === "ALL" ? "bg-primary text-white" : "bg-gray-light text-gray-dark hover:text-black"
              }`}
            >
              {td(lang, "all_regions")}
            </button>
            {regions.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  region === r ? "bg-primary text-white" : "bg-gray-light text-gray-dark hover:text-black"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="w-full md:w-72">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={td(lang, "search_placeholder")}
              aria-label={td(lang, "search_placeholder")}
              className="field !rounded-full !py-2"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-gray-light bg-white p-10 text-center space-y-4">
            <p className="text-gray-dark">{td(lang, "no_results")}</p>
            <button
              type="button"
              onClick={() => { setRegion("ALL"); setQuery(""); }}
              className="btn btn-primary"
            >
              {td(lang, "reset_filters")}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filtered.map((d) => {
              const count = tourCounts[d.id] ?? 0;
              return (
                <article
                  key={d.id}
                  className="group relative h-[430px] overflow-hidden rounded-3xl text-white shadow-4xl"
                >
                  <img
                    src={d.image}
                    alt={d.name?.[lang] ?? ""}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col justify-between">
                    <div className="p-5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-black/35 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white">
                        <span className="size-2 rounded-full bg-yellow" aria-hidden="true" />
                        {d.region}
                      </span>
                      <span className="rounded-full bg-white text-black px-3.5 py-1.5 text-xs sm:text-sm font-semibold shadow-sm">
                        {td(lang, "from")} €{d.fromPrice}
                      </span>
                    </div>

                    <div className="relative z-10 bg-gradient-to-t from-black/85 from-15% via-black/40 to-transparent">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 backdrop-blur-[10px] [mask-image:linear-gradient(transparent,black_45%,black)]"
                      />
                      <div className="relative space-y-3 p-6 pt-10">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-2xl lg:text-[28px]/tight font-medium">
                            {d.name?.[lang]}
                          </h2>
                          {count > 0 && (
                            <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full shrink-0">
                              {count} {td(lang, "tours_count")}
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-2 text-sm sm:text-base text-white/85">
                          {d.summary?.[lang]}
                        </p>
                        <Link
                          href={href("destinations", lang, d)}
                          className="btn w-full justify-between !bg-white !text-black hover:!bg-white/95"
                        >
                          <span>{td(lang, "discover")}</span>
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
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

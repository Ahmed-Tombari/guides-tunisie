"use client";
import { useMemo, useState } from "react";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import TourGrid from "./TourGrid";

export default function ToursBrowser({
  lang,
  tours,
  destinations,
  avgRating,
}: {
  lang: Locale;
  tours: any[];
  destinations: any[];
  avgRating: number;
}) {
  const [destId, setDestId] = useState("ALL");
  const [sort, setSort] = useState<"featured" | "asc" | "desc">("featured");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tours.filter((t) => {
      if (destId !== "ALL" && t.destinationId !== destId) return false;
      if (!q) return true;
      const destName = t.destinationRef?.name?.[lang] || t.destinationRef?.name?.fr || t.destination || "";
      const hay = `${t.title?.[lang] ?? ""} ${t.summary?.[lang] ?? ""} ${destName}`.toLowerCase();
      return hay.includes(q);
    });
    if (sort === "asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [tours, destId, sort, query, lang]);

  return (
    <section className="py-14 lg:py-20 bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.08)_0%,rgba(255,255,255,0.1)_100%)]">
      <div className="wf-container space-y-10">
        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-gray-light bg-white p-4 sm:p-5 shadow-3xl">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDestId("ALL")}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                destId === "ALL" ? "bg-primary text-white" : "bg-gray-light text-gray-dark hover:text-black"
              }`}
            >
              {td(lang, "all_destinations")}
            </button>
            {destinations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDestId(d.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  destId === d.id ? "bg-primary text-white" : "bg-gray-light text-gray-dark hover:text-black"
                }`}
              >
                {d.name?.[lang] || d.name?.fr}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={td(lang, "search_placeholder")}
              aria-label={td(lang, "search_placeholder")}
              className="field !rounded-full !py-2 sm:w-60"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              aria-label="Sort tours"
              className="field !rounded-full !py-2 sm:w-48"
            >
              <option value="featured">{td(lang, "sort_featured")}</option>
              <option value="asc">{td(lang, "sort_price_asc")}</option>
              <option value="desc">{td(lang, "sort_price_desc")}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-gray-light bg-white p-10 text-center space-y-4">
            <p className="text-gray-dark">{td(lang, "no_results")}</p>
            <button
              type="button"
              onClick={() => { setDestId("ALL"); setSort("featured"); setQuery(""); }}
              className="btn btn-primary"
            >
              {td(lang, "reset_filters")}
            </button>
          </div>
        ) : (
          <TourGrid lang={lang} items={filtered} avgRating={avgRating} />
        )}
      </div>
    </section>
  );
}

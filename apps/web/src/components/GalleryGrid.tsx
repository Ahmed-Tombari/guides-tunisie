"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { SpotlightCard } from "./motion/react-bits";

const CATEGORY_LABELS: Record<string, Record<Locale, string>> = {
  ALL: { fr: "Toutes", en: "All", de: "Alle", ar: "الكل" },
  "Sahara & Desert": { fr: "Sahara & Désert", en: "Sahara & Desert", de: "Sahara & Wüste", ar: "الصحراء والكثبان" },
  "Sea & Coast": { fr: "Mer & Côte", en: "Sea & Coast", de: "Meer & Küste", ar: "البحر والساحل" },
  "Nature & Oasis": { fr: "Nature & Oasis", en: "Nature & Oasis", de: "Natur & Oasen", ar: "الطبيعة والواحات" },
  "Historical Landmarks": { fr: "Sites historiques", en: "Historical Landmarks", de: "Historische Orte", ar: "المعالم التاريخية" },
};

function labelForCategory(cat: string, lang: Locale): string {
  return CATEGORY_LABELS[cat]?.[lang] ?? cat;
}

export default function GalleryGrid({
  lang,
  items,
  showFilters = true,
}: {
  lang: Locale;
  items: any[];
  showFilters?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<string>("ALL");
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(items.map((i) => i.destination).filter(Boolean))) as string[];
    return uniq.length > 1 ? ["ALL", ...uniq] : [];
  }, [items]);

  const visible = useMemo(
    () => (category === "ALL" ? items : items.filter((i) => i.destination === category)),
    [items, category]
  );

  const alt = (i: any) => i.alt?.[lang] || i.alt?.fr || "";
  const cap = (i: any) => i.caption?.[lang] || i.caption?.fr || "";

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % visible.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, visible.length]);

  const cur = open !== null && visible[open] ? visible[open] : null;
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + visible.length) % visible.length));

  return (
    <>
      {showFilters && categories.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(cat);
                  setOpen(null);
                }}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "bg-gray-light text-gray-dark hover:bg-primary/10 hover:text-primary"
                }`}
              >
                {labelForCategory(cat, lang)}
              </button>
            );
          })}
        </div>
      )}

      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((it, i) => (
          <li key={it.id}>
            <SpotlightCard
              spotlightColor="rgba(0, 117, 149, 0.11)"
              className="border-gray-light shadow-3xl hover:shadow-4xl group h-full rounded-3xl border bg-white transition duration-300"
            >
              <div className="flex h-full flex-col gap-4 p-4">
                <button
                  type="button"
                  onClick={(e) => { opener.current = e.currentTarget; setOpen(i); }}
                  aria-label={alt(it)}
                  className="relative h-60 w-full overflow-hidden rounded-2xl bg-gray-light text-start"
                >
                  <img
                    src={it.url}
                    alt={alt(it)}
                    loading="lazy"
                    className="h-full w-full object-cover duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 z-[1] grid place-content-center bg-black/20 opacity-0 transition duration-300 group-hover:opacity-100">
                    <span className="btn group/link !bg-white/25 !text-white backdrop-blur-[4px]">
                      <span>{td(lang, "view_details")}</span>
                      <span className="grid size-6 shrink-0 place-content-center rounded-full bg-white text-black duration-300 group-hover/link:rotate-45">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M13 5H19V11" />
                          <path d="M19 5L5 19" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </button>

                {(it.destination || cap(it) || alt(it)) && (
                  <div className="space-y-1.5 px-1">
                    {it.destination && (
                      <span className="text-primary bg-primary/10 inline-block rounded-full px-3 py-1 text-xs font-semibold">
                        {labelForCategory(it.destination, lang)}
                      </span>
                    )}
                    <p className="text-base font-medium text-black line-clamp-1">
                      {cap(it) || alt(it)}
                    </p>
                    {it.credit && (
                      <p className="text-xs text-gray">{td(lang, "photo_credit")}: {it.credit}</p>
                    )}
                  </div>
                )}
              </div>
            </SpotlightCard>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={cur ? alt(cur) : "Photo"}
        onClose={() => { setOpen(null); opener.current?.focus(); }}
        onClick={(e) => { if (e.target === dialog.current) setOpen(null); }}
        className="p-0 bg-transparent max-w-none w-full h-full backdrop:bg-blue/90 backdrop:backdrop-blur-md"
      >
        {cur && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-4 sm:p-6 animate-dialog-pop">
            <div className="text-xs font-medium tracking-widest uppercase text-white bg-white/15 px-3.5 py-1 rounded-full">
              {(open ?? 0) + 1} / {visible.length}
            </div>
            <img
              src={cur.url}
              alt={alt(cur)}
              className="max-h-[72vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />
            <p className="text-white text-center max-w-2xl text-sm sm:text-base" aria-live="polite">
              {cap(cur)}
              {(cur.credit || cur.destination) && (
                <span className="block text-xs sm:text-sm text-white/75 mt-1">
                  {[cur.destination && labelForCategory(cur.destination, lang), cur.credit && `${td(lang, "photo_credit")}: ${cur.credit}`].filter(Boolean).join(" · ")}
                </span>
              )}
            </p>
            <div className="flex gap-3">
              <button type="button" className="btn !bg-white/15 !text-white hover:!bg-white/25" onClick={() => step(-1)}>
                <span aria-hidden="true" className="rtl:rotate-180">←</span> {td(lang, "prev")}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setOpen(null)}>{td(lang, "close")}</button>
              <button type="button" className="btn !bg-white/15 !text-white hover:!bg-white/25" onClick={() => step(1)}>
                {td(lang, "next")} <span aria-hidden="true" className="rtl:rotate-180">→</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

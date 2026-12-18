"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { href } from "@/lib/routes";
import { ensureGsapPlugins, gsap, prefersReducedMotion, supportsHoverPointer, useGSAP } from "./motion/gsapSetup";

export default function ExperiencesInteractiveRows({
  lang,
  tours,
}: {
  lang: Locale;
  tours: any[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const lastX = useRef<number | null>(null);

  const activeTour = tours.find((t) => t.id === hoveredId) ?? null;

  useGSAP(
    () => {
      ensureGsapPlugins();
      const container = containerRef.current;
      const preview = previewRef.current;
      if (!container || !preview || prefersReducedMotion() || !supportsHoverPointer()) return;

      const xTo = gsap.quickTo(preview, "x", { duration: 0.38, ease: "power3.out" });
      const yTo = gsap.quickTo(preview, "y", { duration: 0.38, ease: "power3.out" });
      const rotTo = gsap.quickTo(preview, "rotation", { duration: 0.42, ease: "power3.out" });

      const onMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const vx = lastX.current === null ? 0 : x - lastX.current;
        lastX.current = x;

        xTo(x);
        yTo(y);
        rotTo(Math.max(-9, Math.min(9, vx * 0.45 - 4)));
      };

      const onLeave = () => {
        lastX.current = null;
        setHoveredId(null);
      };

      container.addEventListener("pointermove", onMove);
      container.addEventListener("pointerleave", onLeave);
      return () => {
        container.removeEventListener("pointermove", onMove);
        container.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative overflow-x-auto lg:overflow-visible">
      {/* GSAP cursor-following floating preview card (desktop pointer only) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block transition-opacity duration-300 ${
          activeTour ? "opacity-100" : "opacity-0"
        }`}
        style={{ willChange: "transform, opacity" }}
      >
        <div className="relative h-40 w-64 rounded-3xl p-1.5 bg-white/15 backdrop-blur-md shadow-2xl border border-white/25">
          {activeTour && (
            <img
              src={activeTour.image}
              alt=""
              className="h-full w-full rounded-[20px] object-cover"
            />
          )}
        </div>
      </div>

      <table className="top-experiences-table w-full border-y border-white/20 text-white xl:text-xl">
        <tbody>
          {tours.map((t) => {
            const destName =
              t.destinationRef?.name?.[lang] || t.destinationRef?.name?.fr || t.destination || "Tunisia";
            const isActive = hoveredId === t.id;
            return (
              <tr
                key={t.id}
                onPointerEnter={() => setHoveredId(t.id)}
                className="group relative transition-colors duration-300 hover:bg-white/[0.06]"
              >
                <td className="font-medium transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  {t.title?.[lang]}
                </td>
                <td className="text-white/80 text-base lg:text-lg">
                  {destName} · {t.duration}
                </td>
                <td className="text-white/90 font-medium text-base lg:text-lg">
                  {td(lang, "from")} {t.currency === "EUR" ? "€" : `${t.currency} `}
                  {t.price}
                </td>
                <td className="hidden w-full min-w-[200px] lg:table-cell">
                  <span
                    className={`inline-block text-xs uppercase tracking-[0.2em] text-white/40 transition-opacity duration-300 ${
                      isActive ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    {destName}
                  </span>
                </td>
                <td>
                  <Link
                    href={href("tours", lang, t)}
                    aria-label={t.title?.[lang] ?? td(lang, "view_details")}
                    className="group-hover:text-blue grid size-10 shrink-0 place-content-center rounded-full bg-white/20 text-white transition duration-300 group-hover:bg-white group-hover:scale-105"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="transition duration-300 group-hover:rotate-45 rtl:-scale-x-100"
                    >
                      <path d="M13 5H19V11" />
                      <path d="M19 5L5 19" />
                    </svg>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

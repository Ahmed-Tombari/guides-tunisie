"use client";
import { useRef } from "react";
import { ensureGsapPlugins, gsap, prefersReducedMotion, supportsHoverPointer, useGSAP } from "../gsapSetup";

/**
 * Adapted from React Bits — Magnet.
 * GSAP quickTo magnetic cursor pull for primary CTAs and icon buttons.
 */
export default function Magnet({
  children,
  className = "",
  strength = 0.28,
  maxOffset = 10,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = wrapRef.current;
      if (!el || prefersReducedMotion() || !supportsHoverPointer()) return;

      const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-maxOffset, Math.min(maxOffset, (e.clientX - cx) * strength));
        const dy = Math.max(-maxOffset, Math.min(maxOffset, (e.clientY - cy) * strength));
        xTo(dx);
        yTo(dy);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: wrapRef, dependencies: [strength, maxOffset] }
  );

  return (
    <div ref={wrapRef} className={`inline-flex ${className}`.trim()} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}

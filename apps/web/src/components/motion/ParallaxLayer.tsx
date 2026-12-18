"use client";
import { useRef } from "react";
import { ensureGsapPlugins, gsap, prefersReducedMotion, useGSAP } from "./gsapSetup";

export default function ParallaxLayer({
  children,
  className = "",
  yPercent = 12,
  scale,
  triggerRef,
}: {
  children: React.ReactNode;
  className?: string;
  yPercent?: number;
  scale?: number;
  triggerRef?: React.RefObject<HTMLElement | null>;
}) {
  const layerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = layerRef.current;
      if (!el || prefersReducedMotion()) return;
      const trigger = triggerRef?.current ?? el.parentElement ?? el;

      gsap.fromTo(
        el,
        { yPercent: -yPercent * 0.5, scale: scale ? 1 + scale : 1 },
        {
          yPercent: yPercent * 0.5,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    },
    { scope: layerRef, dependencies: [yPercent, scale] }
  );

  return (
    <div ref={layerRef} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}

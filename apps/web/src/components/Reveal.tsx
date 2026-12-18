"use client";
import { useRef } from "react";
import { ensureGsapPlugins, gsap, prefersReducedMotion, useGSAP } from "./motion/gsapSetup";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 26,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      const rect = el.getBoundingClientRect();
      // Keep above-the-fold content visible immediately with crisp subtle entrance
      if (rect.top < window.innerHeight * 0.94) {
        gsap.fromTo(
          el,
          { opacity: 0.001, y: Math.min(y, 18) },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            delay: delay / 1000,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.82,
          delay: delay / 1000,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        }
      );
    },
    { scope: ref, dependencies: [delay, y] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

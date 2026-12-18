"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../gsapSetup";

/**
 * Adapted from React Bits — BlurText.
 * Word-level blur-to-sharp entrance so Arabic cursive shaping stays completely intact in RTL.
 */
export default function BlurText({
  text,
  className = "",
  delay = 0,
  stepDelay = 65,
  animateOnMount = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  stepDelay?: number;
  animateOnMount?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }
    if (animateOnMount) {
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animateOnMount]);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <span ref={ref} className={`inline ${className}`.trim()}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block will-change-[transform,opacity,filter]"
          style={{
            opacity: visible ? 1 : 0,
            filter: visible ? "blur(0px)" : "blur(10px)",
            transform: visible ? "translate3d(0,0,0)" : "translate3d(0,14px,0)",
            transition: `opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${delay + idx * stepDelay}ms, filter 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${delay + idx * stepDelay}ms, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${delay + idx * stepDelay}ms`,
            marginInlineEnd: idx < words.length - 1 ? "0.26em" : undefined,
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

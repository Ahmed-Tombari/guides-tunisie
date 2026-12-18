"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../gsapSetup";

/**
 * Adapted from React Bits — CountUp.
 * Smooth eased counter triggered when scrolled into view.
 */
export default function CountUp({
  to,
  from = 0,
  durationMs = 1350,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: {
  to: number;
  from?: number;
  durationMs?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState<number>(to);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      setValue(to);
      started.current = true;
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || started.current) return;
        started.current = true;
        obs.disconnect();

        const start = performance.now();
        setValue(from);

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          // expo-out curve for crisp deceleration
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          setValue(from + (to - from) * eased);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setValue(to);
          }
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [to, from, durationMs]);

  const formatted = value.toFixed(decimals);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

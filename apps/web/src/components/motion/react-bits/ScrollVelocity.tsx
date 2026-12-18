"use client";
import { useEffect, useRef } from "react";
import { useSmoothScroll } from "../SmoothScrollProvider";
import { prefersReducedMotion } from "../gsapSetup";

/**
 * Adapted from React Bits — ScrollVelocity.
 * Infinite horizontal marquee ribbon whose speed & direction dynamically respond
 * to live Lenis scroll velocity. RTL-safe and styled for Wayfare typography.
 */
export default function ScrollVelocity({
  items,
  baseSpeed = 38,
  direction = 1,
  className = "",
  itemClassName = "",
  separator = "✦",
}: {
  items: string[];
  baseSpeed?: number;
  direction?: 1 | -1;
  className?: string;
  itemClassName?: string;
  separator?: string;
}) {
  const { getVelocity } = useSmoothScroll();
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group || prefersReducedMotion()) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    let smoothedBoost = 0;
    const dir = document.documentElement.dir === "rtl" ? -direction : direction;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rawVel = getVelocity();
      const targetBoost = Math.max(-240, Math.min(240, rawVel * 12));
      smoothedBoost += (targetBoost - smoothedBoost) * 0.08;

      const width = group.offsetWidth || 1;
      const move = (baseSpeed * dir + smoothedBoost * dir) * dt;
      offset -= move;

      // Wrap seamlessly within [ -width, 0 ]
      while (offset <= -width) offset += width;
      while (offset > 0) offset -= width;

      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [baseSpeed, direction, getVelocity]);

  if (!items.length) return null;

  const renderGroup = (ariaHidden = false, ref?: React.RefObject<HTMLDivElement>) => (
    <div
      ref={ref}
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-8 pe-8 lg:gap-12 lg:pe-12"
    >
      {items.map((label, idx) => (
        <span key={`${label}-${idx}`} className="inline-flex items-center gap-8 lg:gap-12 whitespace-nowrap">
          <span
            className={`${
              idx % 2 === 1 ? "font-playfair italic font-medium" : "font-medium tracking-tight"
            } ${itemClassName}`.trim()}
          >
            {label}
          </span>
          <span aria-hidden="true" className="text-yellow text-sm lg:text-base opacity-80">
            {separator}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      dir="ltr"
      className={`relative overflow-hidden select-none ${className}`.trim()}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center"
        style={{ willChange: "transform" }}
      >
        {renderGroup(false, groupRef)}
        {renderGroup(true)}
        {renderGroup(true)}
      </div>
    </div>
  );
}

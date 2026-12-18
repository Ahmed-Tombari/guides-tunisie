"use client";
import { useRef, useState } from "react";
import { prefersReducedMotion, supportsHoverPointer } from "../gsapSetup";

/**
 * Adapted from React Bits — SpotlightCard.
 * Dynamic cursor-tracking radial spotlight glow tuned for Wayfare teal/light/dark surfaces.
 */
export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(0, 117, 149, 0.14)",
  radius = 320,
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  radius?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !supportsHoverPointer()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleLeave = () => {
    setPos((prev) => (prev.active ? { ...prev, active: false } : prev));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(${radius}px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-[1] h-full">{children}</div>
    </div>
  );
}

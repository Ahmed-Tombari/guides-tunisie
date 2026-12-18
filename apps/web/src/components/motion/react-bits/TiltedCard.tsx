"use client";
import { useRef, useState } from "react";
import { prefersReducedMotion, supportsHoverPointer } from "../gsapSetup";

/**
 * Adapted from React Bits — TiltedCard.
 * Restrained 3D perspective tilt + dynamic soft glare sheen for luxury editorial cards.
 */
export default function TiltedCard({
  children,
  className = "",
  maxTilt = 5.5,
  glare = true,
  scale = 1.015,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{
    rx: number;
    ry: number;
    gx: number;
    gy: number;
    active: boolean;
  }>({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !supportsHoverPointer()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setStyle({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => {
    setStyle((prev) => (prev.active ? { rx: 0, ry: 0, gx: 50, gy: 50, active: false } : prev));
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative h-full [perspective:950px] ${className}`.trim()}
    >
      <div
        className="relative h-full w-full transition-transform duration-300 ease-out"
        style={{
          transform: style.active
            ? `rotateX(${style.rx.toFixed(2)}deg) rotateY(${style.ry.toFixed(2)}deg) scale3d(${scale},${scale},1)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        {children}
        {glare && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: style.active ? 1 : 0,
              background: `radial-gradient(280px circle at ${style.gx}% ${style.gy}%, rgba(255,255,255,0.22), transparent 65%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}

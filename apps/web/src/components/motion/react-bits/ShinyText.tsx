"use client";

/**
 * Adapted from React Bits — ShinyText.
 * Subtle Mediterranean light shimmer sweep across badges, labels, or accent copy.
 */
export default function ShinyText({
  children,
  className = "",
  speedSec = 4.2,
  tone = "light",
}: {
  children: React.ReactNode;
  className?: string;
  speedSec?: number;
  tone?: "light" | "primary";
}) {
  const sheenClass = tone === "primary" ? "rb-shiny-primary" : "rb-shiny-light";
  return (
    <span
      className={`rb-shiny-text ${sheenClass} ${className}`.trim()}
      style={{ ["--rb-shiny-duration" as string]: `${speedSec}s` }}
    >
      {children}
    </span>
  );
}

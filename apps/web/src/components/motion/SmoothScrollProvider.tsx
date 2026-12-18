"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ensureGsapPlugins, gsap, prefersReducedMotion, ScrollTrigger } from "./gsapSetup";

interface SmoothScrollContextValue {
  scrollTo: (target: number | string | HTMLElement, options?: { offset?: number; duration?: number; immediate?: boolean }) => void;
  getVelocity: () => number;
  getProgress: () => number;
  active: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: (target) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: "smooth" });
    }
  },
  getVelocity: () => 0,
  getProgress: () => 0,
  active: false,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const velocityRef = useRef(0);
  const progressRef = useRef(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    ensureGsapPlugins();

    const updateProgressBar = (progress: number) => {
      progressRef.current = progress;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
      }
    };

    if (prefersReducedMotion()) {
      const onScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        updateProgressBar(window.scrollY / max);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
      prevent: (node) =>
        Boolean(node.closest("dialog, [data-lenis-prevent], .overflow-y-auto, textarea, select")),
    });

    lenisRef.current = lenis;
    setActive(true);
    document.documentElement.classList.add("lenis", "lenis-smooth");

    const onLenisScroll = (e: Lenis) => {
      velocityRef.current = e.velocity;
      updateProgressBar(e.progress);
      ScrollTrigger.update();
    };

    lenis.on("scroll", onLenisScroll);

    // Frame-lock Lenis to GSAP's ticker so ScrollTrigger & Lenis never drift
    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    // Smoothly handle in-page anchor clicks (#contact, #tours, etc.)
    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr) return;

      let hash = "";
      if (hrefAttr.startsWith("#") && hrefAttr.length > 1) {
        hash = hrefAttr;
      } else {
        try {
          const url = new URL(anchor.href, window.location.href);
          if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash.length > 1) {
            hash = url.hash;
          }
        } catch {
          return;
        }
      }

      if (!hash) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -72, duration: 1.05 });
    };

    document.addEventListener("click", onAnchorClick);

    // Refresh ScrollTrigger measurements after web fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    }

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(rafCallback);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      setActive(false);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, []);

  // Reset scroll cleanly when navigating between App Router pages
  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (lenisRef.current) {
      if (hash && hash.length > 1) {
        const el = document.getElementById(hash.slice(1));
        if (el) {
          requestAnimationFrame(() => lenisRef.current?.scrollTo(el, { offset: -72, duration: 0.9 }));
        }
      } else {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [pathname]);

  const value: SmoothScrollContextValue = {
    scrollTo: (target, options) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? -72,
          duration: options?.duration ?? 1.0,
          immediate: options?.immediate ?? false,
        });
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      } else {
        const el = typeof target === "string" ? document.querySelector(target) : target;
        el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    },
    getVelocity: () => velocityRef.current,
    getProgress: () => progressRef.current,
    active,
  };

  return (
    <SmoothScrollContext.Provider value={value}>
      {/* Sleek scroll progress hairline driven by Lenis */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left rtl:origin-right bg-gradient-to-r rtl:bg-gradient-to-l from-primary via-[#0099bd] to-yellow"
          style={{ transform: "scaleX(0)", willChange: "transform" }}
        />
      </div>
      {children}
    </SmoothScrollContext.Provider>
  );
}

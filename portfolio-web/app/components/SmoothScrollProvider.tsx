"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ScrollMetrics {
  scroll: number;
  limit: number;
  progress: number;
  velocity: number;
}

type ScrollListener = (metrics: ScrollMetrics) => void;

interface SmoothScrollContextType {
  lenis: Lenis | null;
  scrollTo: (target: string | HTMLElement, options?: { offset?: number; duration?: number }) => void;
  stop: () => void;
  start: () => void;
  subscribeScroll: (listener: ScrollListener) => () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  subscribeScroll: () => () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const listenersRef = useRef<Set<ScrollListener>>(new Set());

  const subscribeScroll = useCallback((listener: ScrollListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const onNativeScroll = () => {
        const scroll = window.scrollY;
        const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, scroll / limit));
        listenersRef.current.forEach((fn) => fn({ scroll, limit, progress, velocity: 0 }));
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", (e: { scroll: number; limit: number; progress: number; velocity: number }) => {
      if (e.scroll < 0) {
        lenis.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
      ScrollTrigger.update();
      const metrics: ScrollMetrics = {
        scroll: e.scroll ?? window.scrollY,
        limit: e.limit ?? Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
        progress: e.progress ?? 0,
        velocity: e.velocity ?? 0,
      };
      listenersRef.current.forEach((fn) => fn(metrics));
    });

    // Hard-lock upward wheel & touch overscroll at the top of the page
    const handleWheel = (e: WheelEvent) => {
      if ((window.scrollY <= 0 || (lenisRef.current?.scroll ?? 0) <= 0) && e.deltaY < 0) {
        e.preventDefault();
      }
    };
    window.addEventListener("wheel", handleWheel, { passive: false });

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        touchStartY = e.touches[0].clientY;
      }
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (
        (window.scrollY <= 0 || (lenisRef.current?.scroll ?? 0) <= 0) &&
        e.touches &&
        e.touches[0] &&
        e.touches[0].clientY > touchStartY
      ) {
        e.preventDefault();
      }
    };
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback(
    (target: string | HTMLElement, options?: { offset?: number; duration?: number }) => {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (lenisRef.current) {
        // Ensure Lenis is resumed before scrolling (e.g. when triggered from an open modal/menu)
        lenisRef.current.start();
        if (el instanceof HTMLElement) {
          lenisRef.current.scrollTo(el, {
            offset: options?.offset ?? 0,
            duration: options?.duration ?? 1.05,
            force: true,
          });
        } else {
          lenisRef.current.scrollTo(target, {
            offset: options?.offset ?? 0,
            duration: options?.duration ?? 1.05,
            force: true,
          });
        }
      } else if (el instanceof HTMLElement) {
        const top = el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
        window.scrollTo({ top, behavior: "smooth" });
      }
    },
    []
  );

  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);

  return (
    <SmoothScrollContext.Provider
      value={{ lenis: null, scrollTo, stop, start, subscribeScroll }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}

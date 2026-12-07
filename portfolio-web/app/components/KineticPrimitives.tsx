"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";

/**
 * Dual-slot vertical roll text on parent `.group` or `.kinetic-trigger` hover.
 * Uses pure GPU transform transitions with zero layout shift.
 */
export function KineticText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <span className={`kinetic-slot-wrap ${className}`}>
      <span className="kinetic-slot-primary">{children}</span>
      <span aria-hidden="true" className="kinetic-slot-secondary">
        {children}
      </span>
    </span>
  );
}

/**
 * Diagonal arrow corner-swap glyph on hover.
 */
export function KineticArrow({
  glyph = "↗",
  className = "",
}: {
  glyph?: string;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`kinetic-arrow-wrap ${className}`}>
      <span className="kinetic-arrow-a">{glyph}</span>
      <span className="kinetic-arrow-b">{glyph}</span>
    </span>
  );
}

/**
 * Subtle magnetic pointer pull (±6px max) on fine-pointer desktop devices.
 */
export function MagneticWrap({
  children,
  strength = 6,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || reduced) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.38, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.38, ease: "expo.out" });

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      xTo(Math.max(-1, Math.min(1, relX)) * strength);
      yTo(Math.max(-1, Math.min(1, relY)) * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}

/**
 * Four crisp architectural corner brackets that snap in when parent `.group` is hovered.
 */
export function CornerTicks({
  sizeClass = "w-2 h-2",
  colorClass = "border-[var(--accent)]",
}: {
  sizeClass?: string;
  colorClass?: string;
}) {
  return (
    <span aria-hidden="true" className="pointer-events-none">
      <span
        className={`absolute top-0 left-0 ${sizeClass} border-t border-l ${colorClass} opacity-0 scale-75 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-x-px group-hover:-translate-y-px`}
      />
      <span
        className={`absolute top-0 right-0 ${sizeClass} border-t border-r ${colorClass} opacity-0 scale-75 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-px group-hover:-translate-y-px`}
      />
      <span
        className={`absolute bottom-0 left-0 ${sizeClass} border-b border-l ${colorClass} opacity-0 scale-75 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-x-px group-hover:translate-y-px`}
      />
      <span
        className={`absolute bottom-0 right-0 ${sizeClass} border-b border-r ${colorClass} opacity-0 scale-75 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-px group-hover:translate-y-px`}
      />
    </span>
  );
}

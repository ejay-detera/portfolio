"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";
import FilmGrainOverlay from "./FilmGrainOverlay";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PARTNERS = [
  "GDG on Campus PUP",
  "Commonwealth IT",
  "Siklaw Esports",
  "Client Commissions",
];

const METRICS = [
  { target: 8, suffix: "+", label: "Shipped systems" },
  { target: 7, suffix: "", label: "Verified credentials" },
  { target: 5, suffix: "", label: "Leadership & dev roles" },
  { target: 3, suffix: "+", label: "Years building software" },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const statRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { scrollTo } = useSmoothScroll();
  const { openResume } = useResumeViewer();

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      METRICS.forEach((metric, idx) => {
        const el = statRefs.current[idx];
        if (!el) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: metric.target,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${metric.suffix}`;
          },
          onComplete: () => {
            el.textContent = `${metric.target}${metric.suffix}`;
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip min-h-dvh flex flex-col justify-center py-10 sm:py-12 lg:py-8 lg:pl-[76px] bg-[oklch(0.225_0.006_60_/_0.92)] border-b border-dashed border-[var(--line-strong)]/60"
    >
      <FilmGrainOverlay />
      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {/* Top Row: Portrait matching text column height & flush on horizontal line (Left) + Narrative (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          {/* Left Column: Portrait scaled ~88% of adjacent text column height and seated flush on the dashed divider */}
          <div className="lg:col-span-5 relative flex items-end justify-center min-h-[260px] sm:min-h-[310px] lg:min-h-0">
            <div
              className="relative w-full max-w-[400px] h-[260px] sm:h-[310px] lg:max-w-none lg:h-auto lg:absolute lg:inset-x-0 lg:top-[12%] lg:bottom-0 flex items-end justify-center translate-y-[1px]"
            >
              {/* Subtle Static Geometric Linework Behind Portrait */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 420"
                className="pointer-events-none absolute inset-0 w-full h-full text-[var(--line-strong)] opacity-35"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <polygon points="210,24 374,118 374,306 210,400 46,306 46,118" />
                <circle
                  cx="210"
                  cy="212"
                  r="108"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeDasharray="5 5"
                />
              </svg>

              <Image
                src="/ejay-hoodie-cropped.png"
                alt="E-jay P. Detera — Software Engineer"
                fill
                sizes="(max-width: 1024px) 90vw, 480px"
                className="relative z-10 object-contain object-bottom select-none"
              />
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="lg:col-span-7 space-y-4 pb-6 lg:pb-8">
            <div className="space-y-3 about-reveal">
              <span className="text-eyebrow text-[var(--accent)]">About Me</span>
              <h2 className="text-h2 text-[var(--text)] tracking-tight">
                Engineering clear software built for real load
              </h2>
              <div className="w-14 h-[3px] bg-[var(--accent)]" />
            </div>

            <div className="space-y-4 text-sm sm:text-base text-[var(--text-body)] leading-relaxed max-w-[58ch] about-reveal">
              <p>
                I&apos;m a software engineer and Information Technology student at{" "}
                <span className="text-[var(--text)] font-semibold">
                  Polytechnic University of the Philippines – Quezon City Campus
                </span>
                , co-leading software development initiatives at{" "}
                <span className="text-[var(--text)] font-semibold">
                  Google Developer Groups on Campus PUP
                </span>
                .
              </p>
              <p>
                My focus is turning operational constraints into dependable systems — from
                normalized PostgreSQL and MySQL schemas to responsive Next.js interfaces and React
                Native mobile apps.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5 about-reveal">
              <button
                type="button"
                onClick={() => scrollTo("#skills")}
                className="group inline-flex items-center gap-2 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text)] hover:text-[var(--accent)] border-b border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                <KineticText>Inspect tech stack</KineticText>
                <KineticArrow glyph="↓" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo("#experience")}
                className="group inline-flex items-center gap-2 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <KineticText>View experience</KineticText>
                <KineticArrow glyph="→" />
              </button>

              <button
                type="button"
                onClick={openResume}
                className="group inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                <KineticText>View Resume</KineticText>
                <KineticArrow />
              </button>
            </div>

            <div className="pt-4 border-t border-dashed border-[var(--line-strong)]/60 space-y-2 about-reveal">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                Organizations & Teams
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PARTNERS.map((partner) => (
                  <div
                    key={partner}
                    className="text-xs sm:text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                  >
                    {partner}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Band: 4-Column Dashed Metrics Proof Row right beneath the portrait line */}
        <div className="about-reveal border-y border-dashed border-[var(--line-strong)]/65 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-dashed divide-[var(--line-strong)]/65">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="group py-4 sm:py-5 px-4 text-center space-y-1.5 hover:bg-[var(--bg)] transition-colors"
            >
              <div className="text-stat text-[var(--highlight)]">
                <span
                  ref={(el) => {
                    statRefs.current[idx] = el;
                  }}
                >
                  {metric.target}
                  {metric.suffix}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

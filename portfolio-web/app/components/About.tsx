"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";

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
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLDivElement>(null);
  const wireframeRef = useRef<SVGSVGElement>(null);
  const statRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { scrollTo } = useSmoothScroll();
  const { openResume } = useResumeViewer();

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isFinePointer = window.matchMedia("(pointer: fine)").matches;

      if (!reduced) {
        if (portraitWrapRef.current) {
          gsap.from(portraitWrapRef.current, {
            clipPath: "inset(14% 0% 0% 0%)",
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              once: true,
            },
          });
        }

        gsap.from(".about-reveal", {
          y: 20,
          opacity: 0,
          duration: 0.75,
          stagger: 0.07,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });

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
      }

      const stage = portraitWrapRef.current;
      const imgLayer = portraitImgRef.current;
      const wireLayer = wireframeRef.current;

      if (stage && imgLayer && wireLayer && isFinePointer && !reduced) {
        const imgX = gsap.quickTo(imgLayer, "x", { duration: 0.45, ease: "expo.out" });
        const imgY = gsap.quickTo(imgLayer, "y", { duration: 0.45, ease: "expo.out" });
        const wireX = gsap.quickTo(wireLayer, "x", { duration: 0.55, ease: "expo.out" });
        const wireY = gsap.quickTo(wireLayer, "y", { duration: 0.55, ease: "expo.out" });

        const onMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          imgX(nx * 8);
          imgY(ny * 6);
          wireX(-nx * 6);
          wireY(-ny * 6);
        };

        const onLeave = () => {
          imgX(0);
          imgY(0);
          wireX(0);
          wireY(0);
        };

        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerleave", onLeave);
        return () => {
          stage.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointerleave", onLeave);
        };
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="min-h-dvh lg:h-dvh flex flex-col justify-center py-12 lg:py-8 bg-[var(--bg)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-6 lg:space-y-8">
        {/* Top Row: Free Unboxed Large Cutout Portrait (Left) + Narrative (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Free-Standing Large Cutout Portrait (zero box, zero // tags) */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              ref={portraitWrapRef}
              className="group relative w-full max-w-[440px] h-[340px] sm:h-[400px] lg:h-[450px] flex items-end justify-center overflow-visible"
            >
              {/* Subtle Open Geometric Linework Behind Portrait */}
              <svg
                ref={wireframeRef}
                aria-hidden="true"
                viewBox="0 0 420 420"
                className="pointer-events-none absolute inset-0 w-full h-full text-[var(--line-strong)] opacity-35 will-change-transform"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <polygon points="210,24 374,118 374,306 210,400 46,306 46,118" />
                <circle cx="210" cy="212" r="96" stroke="var(--accent)" strokeOpacity="0.4" strokeDasharray="5 5" />
              </svg>

              <div
                ref={portraitImgRef}
                className="relative z-10 h-full w-full flex items-end justify-center will-change-transform"
              >
                <Image
                  src="/ejay-hoodie-cropped.png"
                  alt="E-jay P. Detera — Software Engineer"
                  width={740}
                  height={1052}
                  className="h-full w-auto object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="space-y-2.5 about-reveal">
              <span className="text-eyebrow text-[var(--accent)]">About Me</span>
              <h2 className="text-h2 text-[var(--text)] tracking-tight">
                Engineering clear software built for real load
              </h2>
              <div className="w-14 h-[3px] bg-[var(--accent)]" />
            </div>

            <div className="space-y-3 text-sm sm:text-base text-[var(--text-body)] leading-relaxed max-w-[58ch] about-reveal">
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

            <div className="pt-1 flex flex-wrap items-center gap-5 about-reveal">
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
                className="group inline-flex items-center gap-2 px-3.5 py-2 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <KineticText>View Resume</KineticText>
                <KineticArrow />
              </button>
            </div>

            <div className="pt-4 border-t border-dashed border-[var(--line)] space-y-2.5 about-reveal">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-faint)]">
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

        {/* Bottom Band: 4-Column Dashed Metrics Proof Row */}
        <div className="about-reveal border-y border-dashed border-[var(--line)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-dashed divide-[var(--line)]">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="group py-4 sm:py-6 px-4 text-center space-y-1.5 hover:bg-[var(--bg-raised)] transition-colors"
            >
              <div className="text-stat text-[var(--highlight)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                <span
                  ref={(el) => {
                    statRefs.current[idx] = el;
                  }}
                >
                  {metric.target}
                  {metric.suffix}
                </span>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

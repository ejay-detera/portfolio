"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KineticText, KineticArrow, CornerTicks } from "./KineticPrimitives";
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
  const portraitFrameRef = useRef<HTMLDivElement>(null);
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
        // Masked portrait unmask
        if (portraitFrameRef.current) {
          gsap.from(portraitFrameRef.current, {
            clipPath: "inset(14% 0% 0% 0%)",
            opacity: 0,
            duration: 0.95,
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
          y: 22,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });

        // 4-column metric count-ups
        METRICS.forEach((metric, idx) => {
          const el = statRefs.current[idx];
          if (!el) return;
          const counter = { val: 0 };
          gsap.to(counter, {
            val: metric.target,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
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

      // Dual-layer pointer depth parallax on portrait frame (desktop only)
      const frame = portraitFrameRef.current;
      const imgLayer = portraitImgRef.current;
      const wireLayer = wireframeRef.current;

      if (frame && imgLayer && wireLayer && isFinePointer && !reduced) {
        const imgX = gsap.quickTo(imgLayer, "x", { duration: 0.45, ease: "expo.out" });
        const imgY = gsap.quickTo(imgLayer, "y", { duration: 0.45, ease: "expo.out" });
        const wireX = gsap.quickTo(wireLayer, "x", { duration: 0.55, ease: "expo.out" });
        const wireY = gsap.quickTo(wireLayer, "y", { duration: 0.55, ease: "expo.out" });

        const onMove = (e: PointerEvent) => {
          const rect = frame.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          imgX(nx * 7);
          imgY(ny * 5);
          wireX(-nx * 6);
          wireY(-ny * 6);
        };

        const onLeave = () => {
          imgX(0);
          imgY(0);
          wireX(0);
          wireY(0);
        };

        frame.addEventListener("pointermove", onMove);
        frame.addEventListener("pointerleave", onLeave);
        return () => {
          frame.removeEventListener("pointermove", onMove);
          frame.removeEventListener("pointerleave", onLeave);
        };
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-16 sm:py-24 lg:py-28 bg-[var(--bg)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12 space-y-14 sm:space-y-20">
        {/* Top Row: Framed Cutout Portrait (Left) + Why & How Narrative (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Architectural Portrait Frame with Dual-Layer Wireframe Parallax */}
          <div className="lg:col-span-5">
            <div
              ref={portraitFrameRef}
              className="group relative aspect-[4/4.4] w-full max-w-[420px] mx-auto border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)] overflow-hidden flex items-end justify-center"
            >
              <CornerTicks />

              {/* Geometric Wireframe Backdrop (moves counter to portrait on hover) */}
              <svg
                ref={wireframeRef}
                aria-hidden="true"
                viewBox="0 0 400 440"
                className="pointer-events-none absolute inset-0 w-full h-full text-[var(--line-strong)] opacity-45 will-change-transform"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <rect x="40" y="34" width="320" height="320" strokeDasharray="4 4" />
                <polygon points="200,52 328,126 328,274 200,348 72,274 72,126" />
                <line x1="200" y1="52" x2="200" y2="200" strokeDasharray="3 3" />
                <line x1="328" y1="274" x2="200" y2="200" strokeDasharray="3 3" />
                <line x1="72" y1="274" x2="200" y2="200" strokeDasharray="3 3" />
                <circle cx="200" cy="200" r="56" stroke="var(--accent)" strokeOpacity="0.45" strokeDasharray="4 4" />
              </svg>

              {/* Top-left coordinate tag */}
              <div className="absolute top-3.5 left-4 z-20 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                <span>ARCHITECT // E-JAY DETERA</span>
              </div>

              {/* Cutout Portrait Image */}
              <div
                ref={portraitImgRef}
                className="relative z-10 w-[86%] h-[90%] flex items-end justify-center will-change-transform"
              >
                <Image
                  src="/ejay-hoodie-cropped.png"
                  alt="E-jay P. Detera — Full-Stack Developer"
                  width={740}
                  height={1052}
                  className="h-full w-auto object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                />
              </div>

              {/* Bottom Caption Bar */}
              <div className="absolute bottom-0 left-0 right-0 z-20 px-4 py-2.5 bg-[var(--bg)]/95 border-t border-dashed border-[var(--line)] flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <span>PUP QC · BSIT</span>
                <span className="text-[var(--highlight)] tabular-nums">SINCE 2023</span>
              </div>
            </div>
          </div>

          {/* Right Column: Why and How? Philosophy & Background */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3 about-reveal">
              <span className="text-eyebrow text-[var(--accent)]">/ ABOUT ME · WHY AND HOW?</span>
              <h2 className="text-h2 text-[var(--text)] tracking-tight">
                Engineering clear software built for real load
              </h2>
              <div className="w-14 h-[3px] bg-[var(--accent)]" />
            </div>

            <div className="space-y-4 text-sm sm:text-base text-[var(--text-body)] leading-relaxed max-w-[60ch] about-reveal">
              <p>
                I&apos;m a full-stack developer and Information Technology student at{" "}
                <span className="text-[var(--text)] font-semibold">
                  Polytechnic University of the Philippines – Quezon City Campus
                </span>
                , currently co-leading software development initiatives at{" "}
                <span className="text-[var(--text)] font-semibold">
                  Google Developer Groups on Campus PUP
                </span>
                .
              </p>
              <p>
                My work focuses on turning messy operational constraints into dependable systems —
                from normalized PostgreSQL/MySQL schemas and clean REST boundaries to responsive
                Next.js interfaces and React Native mobile clients.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-6 about-reveal">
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

            {/* Collaborated Organizations Strip */}
            <div className="pt-6 border-t border-dashed border-[var(--line)] space-y-3 about-reveal">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-faint)]">
                ORGANIZATIONS & TEAMS
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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

        {/* Bottom Band: 4-Column Dashed Metrics Proof Row (ex8.tech signature) */}
        <div className="about-reveal border-y border-dashed border-[var(--line)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-dashed divide-[var(--line)]">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="group py-7 sm:py-9 px-4 sm:px-6 text-center space-y-2 hover:bg-[var(--bg-raised)] transition-colors"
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

"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { KineticText, KineticArrow, MagneticWrap } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";

const HeroRetroTV = dynamic(() => import("./HeroRetroTV"), {
  ssr: false,
  loading: () => (
    <div className="w-full flex flex-col items-center">
      <div className="w-full h-[300px] sm:h-[380px] lg:h-[440px] border border-dashed border-[var(--line)]/60 flex items-center justify-center text-xs uppercase tracking-[0.18em] text-[var(--text-faint)]">
        Loading 3D CRT…
      </div>
      <div className="w-full max-w-[440px] h-[42px] mt-2 border border-dashed border-[var(--line)] bg-[var(--bg-sunken)]" />
    </div>
  ),
});

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const metaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tvStageRef = useRef<HTMLDivElement>(null);

  const { scrollTo } = useSmoothScroll();
  const { openResume } = useResumeViewer();

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      if (ruleRef.current) {
        tl.fromTo(
          ruleRef.current,
          { scaleX: 0, transformOrigin: "left" },
          { scaleX: 1, duration: 0.6 }
        );
      }

      const validLines = lineRefs.current.filter(Boolean);
      if (validLines.length) {
        tl.fromTo(
          validLines,
          { yPercent: 112 },
          { yPercent: 0, duration: 1.0, stagger: 0.09 },
          "-=0.4"
        );
      }

      const validMeta = metaRefs.current.filter(Boolean);
      if (validMeta.length) {
        tl.fromTo(
          validMeta,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.08 },
          "-=0.65"
        );
      }

      if (tvStageRef.current) {
        tl.fromTo(
          tvStageRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.0 },
          0.18
        );
      }
    },
    { scope: containerRef }
  );

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[calc(100dvh-4rem)] lg:min-h-dvh flex flex-col justify-center py-10 sm:py-14 lg:py-16 bg-[var(--bg)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Column: Editorial Headline & Primary Actions */}
        <div className="lg:col-span-6 space-y-6 sm:space-y-7 z-10">
          <div className="space-y-3">
            <div
              ref={(el) => {
                metaRefs.current[0] = el;
              }}
              className="flex items-center gap-3"
            >
              <span className="text-eyebrow text-[var(--accent)]">
                E-JAY P. DETERA · PORTFOLIO
              </span>
            </div>
            <div ref={ruleRef} className="w-16 h-[3px] bg-[var(--accent)]" />
          </div>

          <h1 className="text-display text-[var(--text)] uppercase tracking-tight">
            {["Developing", "Resilient", "Systems"].map((word, idx) => (
              <span key={word} className="block overflow-hidden py-0.5">
                <span
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  className={`block ${idx === 2 ? "text-[var(--accent)]" : ""}`}
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <div
            ref={(el) => {
              metaRefs.current[1] = el;
            }}
          >
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-[44ch] leading-relaxed">
              Full-stack developer and PUP QC BSIT student architecting clear, user-friendly, and
              production-tested applications across web, mobile, and relational databases.
            </p>
          </div>

          <div
            ref={(el) => {
              metaRefs.current[2] = el;
            }}
            className="flex flex-wrap items-center gap-5 pt-1"
          >
            <MagneticWrap>
              <button
                type="button"
                onClick={() => scrollTo("#projects")}
                className="group relative inline-flex items-center gap-3 px-6 py-3.5 border border-[var(--line-strong)] hover:border-[var(--accent)] bg-[var(--bg-sunken)] hover:bg-[var(--accent)] text-[var(--text)] hover:text-[var(--on-accent)] text-xs font-semibold tracking-[0.14em] uppercase transition-colors duration-200 cursor-pointer"
              >
                <KineticText>Browse Systems</KineticText>
                <KineticArrow />
              </button>
            </MagneticWrap>

            <button
              type="button"
              onClick={openResume}
              className="group inline-flex items-center gap-2 px-4 py-3.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <KineticText>Resume</KineticText>
              <KineticArrow />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("#contact")}
              className="group inline-flex items-center gap-2 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] hover:text-[var(--accent)] border-b border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <KineticText>Get in touch</KineticText>
              <KineticArrow />
            </button>
          </div>

          <div
            ref={(el) => {
              metaRefs.current[3] = el;
            }}
            className="pt-4 border-t border-dashed border-[var(--line)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--highlight)] shrink-0" />
              <span className="font-medium text-[var(--text)]">
                Software Dev Co-Lead @ GDG PUP
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="https://github.com/ejay-detera"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/e-jay-detera-56221532b/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href="mailto:edetera41@gmail.com"
                aria-label="Send direct email"
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Clickable 3D Retro CRT TV */}
        <div ref={tvStageRef} className="lg:col-span-6 z-10">
          <HeroRetroTV />
        </div>
      </div>
    </section>
  );
}

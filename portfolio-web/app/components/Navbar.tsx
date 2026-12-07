"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Mail, FileText } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";
import { ease, dur } from "../lib/motion";

export const NAV_SECTIONS = [
  { id: "home", code: "01", label: "HERO", name: "Home", summary: "Interactive 3D CRT & overview" },
  { id: "projects", code: "02", label: "MY WORK", name: "My Work", summary: "8 shipped systems & architecture" },
  { id: "about", code: "03", label: "ABOUT", name: "About Me", summary: "Background, metrics & philosophy" },
  { id: "skills", code: "04", label: "SKILLS", name: "Skills", summary: "Full-stack capability matrix" },
  { id: "experience", code: "05", label: "EXPERIENCE", name: "Experience", summary: "5 roles & PUP QC BSIT" },
  { id: "credentials", code: "06", label: "CREDENTIALS", name: "Credentials", summary: "7 verified certifications" },
  { id: "contact", code: "07", label: "CONTACT", name: "Contact", summary: "Direct email & project inquiry" },
] as const;

export default function Navbar() {
  const [activeId, setActiveId] = useState<string>("home");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement>(null);
  const labelStackRef = useRef<HTMLDivElement>(null);
  const dotsStackRef = useRef<HTMLDivElement>(null);

  const { scrollTo, stop, start, subscribeScroll } = useSmoothScroll();
  const { openResume } = useResumeViewer();

  const activeSection =
    NAV_SECTIONS.find((s) => s.id === activeId) ?? NAV_SECTIONS[0];

  // Zero-layout-thrash active section tracking via IntersectionObserver
  useEffect(() => {
    const elements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (!elements.length) return;

    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = "";
        let bestScore = 0;
        for (const sec of NAV_SECTIONS) {
          const score = ratios.get(sec.id) ?? 0;
          if (score > bestScore) {
            bestScore = score;
            bestId = sec.id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-18% 0px -35% 0px",
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Velocity-coupled inertial spring settle on the 68px left rail + progress hairline
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId: number | null = null;
    let lastTime = 0;

    // Two slightly different spring masses create layered mechanical follow-through:
    // scrolling down -> lags upward (-y), then dips cleanly below center (+y) and settles at 0.
    let targetLag = 0;
    let yLabel = 0;
    let vLabel = 0;
    let yDots = 0;
    let vDots = 0;

    const step = (now: number) => {
      const dt = lastTime ? Math.min(0.033, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      // Decay target impulse rapidly toward center once scroll momentum eases
      targetLag *= Math.pow(0.06, dt);
      if (Math.abs(targetLag) < 0.04) targetLag = 0;

      // Primary spring: underdamped single-overshoot settle (zeta ~ 0.62)
      const k1 = 190;
      const c1 = 17.2;
      const a1 = -k1 * (yLabel - targetLag) - c1 * vLabel;
      vLabel += a1 * dt;
      yLabel += vLabel * dt;

      // Secondary spring (index ticks): slightly lighter/snappier for follow-through
      const k2 = 235;
      const c2 = 19.8;
      const targetDots = targetLag * 0.72;
      const a2 = -k2 * (yDots - targetDots) - c2 * vDots;
      vDots += a2 * dt;
      yDots += vDots * dt;

      if (labelStackRef.current) {
        labelStackRef.current.style.transform = `translate3d(0, ${yLabel.toFixed(2)}px, 0)`;
      }
      if (dotsStackRef.current) {
        dotsStackRef.current.style.transform = `translate3d(0, ${yDots.toFixed(2)}px, 0)`;
      }

      const settled =
        Math.abs(targetLag) < 0.05 &&
        Math.abs(yLabel) < 0.05 &&
        Math.abs(vLabel) < 0.05 &&
        Math.abs(yDots) < 0.05 &&
        Math.abs(vDots) < 0.05;

      if (settled) {
        if (labelStackRef.current) labelStackRef.current.style.transform = "translate3d(0, 0, 0)";
        if (dotsStackRef.current) dotsStackRef.current.style.transform = "translate3d(0, 0, 0)";
        rafId = null;
        lastTime = 0;
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    const unsubscribe = subscribeScroll(({ progress, velocity }) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.04, progress)})`;
      }
      if (mobileProgressBarRef.current) {
        mobileProgressBarRef.current.style.transform = `scaleX(${Math.max(0.02, progress)})`;
      }

      if (reduced) return;

      // Clamp velocity impulse to ±14px so it feels weighted & controlled, never chaotic
      const clampedImpulse = Math.max(-14, Math.min(14, -velocity * 0.65));
      targetLag = clampedImpulse;

      if (rafId === null && Math.abs(velocity) > 0.08) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    });

    return () => {
      unsubscribe();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [subscribeScroll]);

  // Pause Lenis and bind Escape when drawer is open
  useEffect(() => {
    if (drawerOpen) {
      stop();
    } else {
      start();
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, stop, start]);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setDrawerOpen(false);
    scrollTo(`#${id}`, { offset: 0, duration: 1.15 });
  };

  return (
    <>
      {/* ============================================================
          DESKTOP: Ultra-Slim 68px Fixed Architectural Left Rail (lg+)
         ============================================================ */}
      <aside
        aria-label="Primary architectural rail navigation"
        className="hidden lg:flex fixed left-0 top-0 bottom-0 z-40 w-[68px] flex-col items-center justify-between py-5 bg-[var(--bg)] border-r border-dashed border-[var(--line)] select-none"
      >
        {/* Live Vertical Accent Progress Hairline along right seam */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-[-1px] bottom-0 w-[2px] pointer-events-none overflow-hidden"
        >
          <div
            ref={progressBarRef}
            className="w-full h-full bg-[var(--accent)] origin-top will-change-transform"
            style={{ transform: "scaleY(0.04)" }}
          />
        </div>

        {/* Top: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          aria-label="Scroll to top — E-jay Detera"
          className="group relative w-11 h-11 flex items-center justify-center border border-transparent hover:border-dashed hover:border-[var(--line-strong)] transition-colors cursor-pointer"
        >
          <Image
            src="/EJ-LOGO.png"
            alt="E-jay Detera Logo"
            width={24}
            height={24}
            priority
            className="w-6 h-auto object-contain transition-transform duration-300 ease-out group-hover:scale-110"
          />
        </button>

        {/* Center: Inertial Velocity-Spring Floating Rail Stack */}
        <div className="flex flex-col items-center gap-6 my-auto">
          {/* Primary Spring Mass: Rotated Live Section Ticker */}
          <div
            ref={labelStackRef}
            className="will-change-transform flex flex-col items-center gap-2"
          >
            <div className="h-28 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeSection.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: ease.out }}
                  className="vertical-rail-label text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)] whitespace-nowrap"
                >
                  <span className="text-[var(--accent)] tabular-nums">{activeSection.code}</span>
                  <span className="mx-1.5 text-[var(--line-strong)]">/</span>
                  <span className="text-[var(--text)]">{activeSection.label}</span>
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Secondary Spring Mass: Interactive 01-07 Section Ticks */}
          <nav
            ref={dotsStackRef}
            aria-label="Section quick-jump ticks"
            className="will-change-transform flex flex-col items-center gap-2"
          >
            {NAV_SECTIONS.map((sec) => {
              const isActive = sec.id === activeId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleNavClick(sec.id)}
                  aria-label={`Jump to ${sec.name}`}
                  className="group relative flex items-center justify-center w-8 h-3 cursor-pointer"
                >
                  <span
                    className={`block h-[1.5px] transition-all duration-300 ease-out ${
                      isActive
                        ? "w-5 bg-[var(--accent)]"
                        : "w-2.5 bg-[var(--line-strong)] group-hover:w-4 group-hover:bg-[var(--text)]"
                    }`}
                  />
                  {/* Floating Label Tooltip on Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 bg-[var(--bg-sunken)] border border-dashed border-[var(--line-strong)] text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--text)] whitespace-nowrap opacity-0 -translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                  >
                    <span className="text-[var(--accent)] tabular-nums mr-1.5">{sec.code}</span>
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Resume + Drawer Trigger + Social Quick Links */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={openResume}
            aria-label="Open Resume Viewer"
            className="w-11 py-1.5 border border-dashed border-[var(--line)] hover:border-[var(--accent)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer flex items-center justify-center gap-1"
          >
            <FileText className="w-3 h-3" />
            <span>CV</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close navigation drawer" : "Open navigation drawer"}
            className="group flex flex-col items-center justify-center w-11 h-12 gap-1.5 border border-dashed border-[var(--line)] hover:border-[var(--accent)] bg-[var(--bg-sunken)] transition-colors cursor-pointer"
          >
            <span
              className={`w-4 h-[1.5px] bg-[var(--text)] transition-transform duration-200 ${
                drawerOpen ? "rotate-45 translate-y-[4px]" : "group-hover:w-5"
              }`}
            />
            <span
              className={`w-4 h-[1.5px] bg-[var(--accent)] transition-transform duration-200 ${
                drawerOpen ? "-rotate-45 -translate-y-[3.5px] bg-[var(--text)]" : ""
              }`}
            />
            <span className="text-[8px] font-semibold tracking-[0.16em] text-[var(--text-muted)] group-hover:text-[var(--text)] mt-0.5">
              {drawerOpen ? "ESC" : "MENU"}
            </span>
          </button>

          <div className="flex flex-col items-center gap-2 pt-2 border-t border-dashed border-[var(--line)]">
            <a
              href="https://github.com/ejay-detera"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <GithubIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.linkedin.com/in/e-jay-detera-56221532b/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <LinkedinIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="mailto:edetera41@gmail.com"
              aria-label="Send Email"
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </aside>

      {/* ============================================================
          MOBILE & TABLET (< lg): Compact Sticky Top Header Bar
         ============================================================ */}
      <header className="lg:hidden sticky top-0 z-40 w-full bg-[var(--bg)] border-b border-dashed border-[var(--line)]">
        <div
          aria-hidden="true"
          className="absolute bottom-[-1px] left-0 right-0 h-[2px] pointer-events-none overflow-hidden"
        >
          <div
            ref={mobileProgressBarRef}
            className="w-full h-full bg-[var(--accent)] origin-left will-change-transform"
            style={{ transform: "scaleX(0.02)" }}
          />
        </div>

        <div className="mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <Image
              src="/EJ-LOGO.png"
              alt="E-jay Detera Logo"
              width={20}
              height={20}
              priority
              className="w-5 h-auto object-contain"
            />
            <span className="font-semibold text-sm tracking-tight text-[var(--text)]">
              E-jay Detera
            </span>
          </button>

          <div className="flex items-center gap-4">
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] tabular-nums">
              <span className="text-[var(--accent)]">{activeSection.code}</span> / {activeSection.label}
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="Toggle navigation menu"
              className="flex items-center gap-2 px-3 py-2 border border-dashed border-[var(--line-strong)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
            >
              <span>{drawerOpen ? "CLOSE" : "MENU"}</span>
              <span className="flex flex-col gap-1">
                <span
                  className={`w-4 h-[1.5px] bg-[var(--text)] transition-transform duration-200 ${
                    drawerOpen ? "rotate-45 translate-y-[2.5px]" : ""
                  }`}
                />
                <span
                  className={`w-4 h-[1.5px] bg-[var(--accent)] transition-transform duration-200 ${
                    drawerOpen ? "-rotate-45 -translate-y-[3px]" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          SLIDE-OUT ARCHITECTURAL NAVIGATION DRAWER
         ============================================================ */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Flat dimmed scrim (no backdrop-filter lag) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: ease.out }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 lg:left-[68px] z-40"
              style={{ backgroundColor: "var(--scrim)" }}
            />

            <motion.nav
              aria-label="Full navigation menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: dur.drawer, ease: ease.out }}
              className="fixed top-0 bottom-0 left-0 lg:left-[68px] z-50 w-full sm:w-[440px] bg-[var(--bg)] border-r border-dashed border-[var(--line-strong)] flex flex-col justify-between overflow-y-auto"
              data-lenis-prevent
            >
              <div className="px-6 sm:px-8 h-16 lg:h-[68px] flex items-center justify-between border-b border-dashed border-[var(--line)] shrink-0">
                <span className="text-eyebrow text-[var(--accent)]">/ DIRECTORY</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="px-3 py-1.5 border border-dashed border-[var(--line-strong)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center divide-y divide-dashed divide-[var(--line)] px-6 sm:px-8 py-4">
                {NAV_SECTIONS.map((sec, idx) => {
                  const isActive = sec.id === activeId;
                  return (
                    <motion.button
                      key={sec.id}
                      type="button"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + idx * 0.04, duration: 0.36, ease: ease.out }}
                      onClick={() => handleNavClick(sec.id)}
                      className="group py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`text-xs font-semibold tabular-nums transition-colors ${
                            isActive
                              ? "text-[var(--highlight)]"
                              : "text-[var(--text-faint)] group-hover:text-[var(--accent)]"
                          }`}
                        >
                          {sec.code}
                        </span>
                        <div>
                          <div
                            className={`text-xl sm:text-2xl font-bold tracking-tight transition-colors ${
                              isActive
                                ? "text-[var(--accent)]"
                                : "text-[var(--text)] group-hover:text-[var(--accent)]"
                            }`}
                          >
                            <KineticText>{sec.name}</KineticText>
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">
                            {sec.summary}
                          </div>
                        </div>
                      </div>

                      <span className="text-sm text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">
                        <KineticArrow />
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="px-6 sm:px-8 py-5 border-t border-dashed border-[var(--line)] flex items-center justify-between gap-3 text-xs text-[var(--text-muted)] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openResume();
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Resume ↗</span>
                </button>
                <span>PUP QC · BSIT</span>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

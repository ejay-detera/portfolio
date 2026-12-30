"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Home,
  Briefcase,
  LayoutGrid,
  User,
  Cpu,
  GitBranch,
  Award,
  Mail,
  FileText,
  Menu,
  X,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";
import { ease, dur, spring } from "../lib/motion";

export const NAV_SECTIONS = [
  { id: "home", code: "01", label: "Home", summary: "Overview & 3D CRT display", icon: Home },
  { id: "about", code: "02", label: "About Me", summary: "Background & engineering metrics", icon: User },
  { id: "projects", code: "03", label: "My Work", summary: "Featured project spotlight", icon: Briefcase },
  { id: "systems-index", code: "04", label: "Systems", summary: "All 11 shipped software builds", icon: LayoutGrid },
  { id: "skills", code: "05", label: "Skills", summary: "Full-stack capability matrix", icon: Cpu },
  { id: "experience", code: "06", label: "Leadership Experience", summary: "5 roles & PUP QC BSIT", icon: GitBranch },
  { id: "credentials", code: "07", label: "Credentials", summary: "6 verified certifications", icon: Award },
  { id: "contact", code: "08", label: "Contact", summary: "Direct email & project inquiry", icon: Mail },
] as const;

export default function Navbar() {
  const [activeId, setActiveId] = useState<string>("home");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const floatingDockRef = useRef<HTMLDivElement>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement>(null);

  const { scrollTo, stop, start, subscribeScroll } = useSmoothScroll();
  const { openResume } = useResumeViewer();

  const activeSection =
    NAV_SECTIONS.find((s) => s.id === activeId) ?? NAV_SECTIONS[0];

  // Track active section by largest visible pixel height in viewport (prevents shorter sections stealing active state)
  useEffect(() => {
    const elements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (!elements.length) return;

    const visiblePx = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visiblePx.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRect.height : 0
          );
        }
        let bestId = "";
        let bestHeight = 0;
        for (const sec of NAV_SECTIONS) {
          const h = visiblePx.get(sec.id) ?? 0;
          if (h > bestHeight) {
            bestHeight = h;
            bestId = sec.id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        threshold: [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Velocity-coupled inertial spring settle on the floating dock
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId: number | null = null;
    let lastTime = 0;
    let targetLag = 0;
    let yDock = 0;
    let vDock = 0;

    const step = (now: number) => {
      const dt = lastTime ? Math.min(0.033, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      targetLag *= Math.pow(0.06, dt);
      if (Math.abs(targetLag) < 0.04) targetLag = 0;

      // Underdamped single-overshoot settle (lags behind scroll, dips past center, settles at rest)
      const k = 195;
      const c = 17.6;
      const a = -k * (yDock - targetLag) - c * vDock;
      vDock += a * dt;
      yDock += vDock * dt;

      if (floatingDockRef.current) {
        floatingDockRef.current.style.transform = `translate3d(0, ${yDock.toFixed(2)}px, 0)`;
      }

      const settled =
        Math.abs(targetLag) < 0.05 &&
        Math.abs(yDock) < 0.05 &&
        Math.abs(vDock) < 0.05;

      if (settled) {
        if (floatingDockRef.current) {
          floatingDockRef.current.style.transform = "translate3d(0, 0, 0)";
        }
        rafId = null;
        lastTime = 0;
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    const unsubscribe = subscribeScroll(({ progress, velocity }) => {
      if (mobileProgressBarRef.current) {
        mobileProgressBarRef.current.style.transform = `scaleX(${Math.max(0.02, progress)})`;
      }

      if (reduced) return;

      const clampedImpulse = Math.max(-11, Math.min(11, -velocity * 0.55));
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

  // Pause Lenis while Whole Menu Navigation Drawer is open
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
    const fallbackTarget =
      id === "systems-index" && !document.getElementById("systems-index")
        ? "projects"
        : id;
    setActiveId(fallbackTarget);
    setDrawerOpen(false);
    // Resume Lenis after drawer unmount effect and scroll smoothly to section top
    start();
    window.setTimeout(() => {
      start();
      scrollTo(`#${fallbackTarget}`, { offset: 0, duration: 1.0 });
    }, 35);
  };

  return (
    <>
      {/* ============================================================
          DESKTOP: Detached Floating Icon Sidebar Dock (lg+)
         ============================================================ */}
      <aside
        aria-label="Floating navigation dock"
        className="hidden lg:flex fixed left-4 xl:left-5 top-1/2 -translate-y-1/2 z-40 select-none"
      >
        <div
          ref={floatingDockRef}
          className="will-change-transform flex flex-col items-center gap-1.5 w-[54px] py-3 px-1.5 rounded-2xl bg-[var(--bg-sunken)]/95 border border-[var(--line-strong)] shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
        >
          {/* Top: Brand Mark */}
          <button
            type="button"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              handleNavClick("home");
            }}
            aria-label="Back to top — E-jay Detera"
            className="group relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[var(--bg-raised)] focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] transition-colors cursor-pointer"
          >
            <Image
              src="/EJ-LOGO.png"
              alt="E-jay Detera Logo"
              width={20}
              height={20}
              priority
              className="w-5 h-auto object-contain transition-transform duration-300 group-hover:scale-110"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-md bg-[var(--bg-sunken)] border border-[var(--line-strong)] text-[11px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 -translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
            >
              E-jay Detera
            </span>
          </button>

          <div className="w-6 h-[1px] bg-[var(--line)] my-0.5" />

          {/* Section Icons */}
          <nav aria-label="Section quick navigation" className="flex flex-col items-center gap-1">
            {NAV_SECTIONS.map((sec) => {
              const isActive = sec.id === activeId;
              const Icon = sec.icon;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    handleNavClick(sec.id);
                  }}
                  aria-label={sec.label}
                  aria-current={isActive ? "location" : undefined}
                  className={`group relative w-9 h-9 rounded-xl flex items-center justify-center focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] transition-colors cursor-pointer ${isActive
                    ? "text-[var(--on-accent)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-raised)]"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="floating-nav-pill"
                      transition={spring}
                      className="absolute inset-0 rounded-xl bg-[var(--accent)]"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 stroke-[1.9]" />

                  {/* Hover Label Tooltip */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-md bg-[var(--bg-sunken)] border border-[var(--line-strong)] text-[11px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 -translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                  >
                    <span className="text-[var(--accent)] tabular-nums mr-1.5">{sec.code}</span>
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="w-6 h-[1px] bg-[var(--line)] my-0.5" />

          {/* Utility Actions: Resume Viewer + Whole Menu Toggle */}
          <button
            type="button"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              openResume();
            }}
            aria-label="Open Resume Viewer"
            className="group relative w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--highlight)] hover:bg-[var(--bg-raised)] focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 stroke-[1.9]" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-md bg-[var(--bg-sunken)] border border-[var(--line-strong)] text-[11px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 -translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
            >
              Resume / CV
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              setDrawerOpen((prev) => !prev);
            }}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close full menu" : "Open full menu"}
            className={`group relative w-9 h-9 rounded-xl flex items-center justify-center focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] transition-colors cursor-pointer ${drawerOpen
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "text-[var(--text)] bg-[var(--bg-raised)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
              }`}
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-md bg-[var(--bg-sunken)] border border-[var(--line-strong)] text-[11px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 -translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
            >
              Full Menu
            </span>
          </button>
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

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-medium text-[var(--text-muted)] tabular-nums">
              <span className="text-[var(--accent)]">{activeSection.code}</span> · {activeSection.label}
            </span>
            <button
              type="button"
              onClick={openResume}
              aria-label="Open Resume Viewer"
              className="px-2.5 py-2 border border-dashed border-[var(--line-strong)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
            >
              CV
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="Toggle full navigation menu"
              className="inline-flex items-center gap-2 px-3 py-2 border border-dashed border-[var(--line-strong)] text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
            >
              {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{drawerOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          WHOLE MENU NAVIGATION OVERLAY (Full Directory)
         ============================================================ */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: ease.out }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40"
              style={{ backgroundColor: "var(--scrim)" }}
            />

            <motion.nav
              aria-label="Full navigation menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: dur.drawer, ease: ease.out }}
              className="fixed top-0 bottom-0 left-0 z-50 w-full sm:w-[460px] bg-[var(--bg)] border-r border-dashed border-[var(--line-strong)] flex flex-col justify-between overflow-y-auto"
              data-lenis-prevent
            >
              <div className="px-6 sm:px-8 h-16 flex items-center justify-between border-b border-dashed border-[var(--line)] shrink-0">
                <span className="text-eyebrow text-[var(--accent)]">Navigation Directory</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="px-3 py-1.5 border border-dashed border-[var(--line-strong)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center divide-y divide-dashed divide-[var(--line)] px-6 sm:px-8 py-3">
                {NAV_SECTIONS.map((sec, idx) => {
                  const isActive = sec.id === activeId;
                  const Icon = sec.icon;
                  return (
                    <motion.button
                      key={sec.id}
                      type="button"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 + idx * 0.035, duration: 0.32, ease: ease.out }}
                      onClick={() => handleNavClick(sec.id)}
                      className="group py-3 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${isActive
                            ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--on-accent)]"
                            : "border-dashed border-[var(--line-strong)] text-[var(--text-muted)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                            }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-xs font-semibold tabular-nums text-[var(--text-faint)]">
                              {sec.code}
                            </span>
                            <span
                              className={`text-lg sm:text-xl font-bold tracking-tight transition-colors ${isActive
                                ? "text-[var(--accent)]"
                                : "text-[var(--text)] group-hover:text-[var(--accent)]"
                                }`}
                            >
                              <KineticText>{sec.label}</KineticText>
                            </span>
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

              <div className="px-6 sm:px-8 py-4 border-t border-dashed border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)] shrink-0">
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

                <div className="flex items-center gap-3">
                  <a
                    href="https://github.com/ejay-detera"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/e-jay-detera-56221532b/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:edetera41@gmail.com"
                    aria-label="Email"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

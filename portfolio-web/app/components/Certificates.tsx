"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { KineticText, KineticArrow, CornerTicks } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { ease } from "../lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface Certificate {
  id: string;
  index: string;
  title: string;
  category: string;
  issuer: string;
  year: string;
  image: string;
  description: string;
}

const CERTIFICATES: Certificate[] = [
  {
    id: "ai-ready",
    index: "01",
    title: "AI Ready ASEAN Youth Challenge",
    category: "AI & Hackathons",
    issuer: "AI Singapore & ASEAN Foundation",
    year: "2026",
    image: "/ai-ready-hackathon-cert.jpg",
    description:
      "Certificate of Appreciation for contributing regional AI solutions tackling ASEAN sustainable development challenges.",
  },
  {
    id: "p2a-hackathon",
    index: "02",
    title: "P2A ASEAN Virtual Hackathon",
    category: "International Hackathon",
    issuer: "Passage to ASEAN (P2A)",
    year: "2025 – 2026",
    image: "/p2a-hackathon.png",
    description:
      "International collaborative hackathon developing cross-border technology initiatives across ASEAN member institutions.",
  },
  {
    id: "icip-cyber",
    index: "03",
    title: "ICIP Cybersecurity Certification",
    category: "Cybersecurity",
    issuer: "ICIP Information Security Program",
    year: "2025",
    image: "/icip-cert.jpg",
    description:
      "Certified proficiency in enterprise cybersecurity defense, penetration testing foundations, and threat mitigation.",
  },
  {
    id: "mabl-testing",
    index: "04",
    title: "Automated Testing & QA Proficiency",
    category: "Software Quality",
    issuer: "Mabl Quality Engineering",
    year: "2025",
    image: "/mabl-cert.jpg",
    description:
      "Proficiency in automated test authoring, end-to-end regression validation, and continuous testing in CI/CD pipelines.",
  },
  {
    id: "intro-cyber",
    index: "05",
    title: "Introduction to Cybersecurity",
    category: "Security Foundations",
    issuer: "Cisco Networking Academy",
    year: "2024",
    image: "/intro-to-cyber-cert.jpg",
    description:
      "Foundational certification in computer network security, encryption principles, and vulnerability scanning.",
  },
  {
    id: "linking-circles",
    index: "06",
    title: "Linking Circles: Ideas into Tech Ventures",
    category: "Entrepreneurship",
    issuer: "Commonwealth Information Society, PUP QC",
    year: "2026",
    image: "/Webinar-Linking-Circles_Feb27_E-Certificate_page-0001.jpg",
    description:
      "Technology venturing workshop focusing on business model generation, seed pitching, and technical MVP validation.",
  },
  {
    id: "career-ai",
    index: "07",
    title: "Career in the Era of Artificial Intelligence",
    category: "AI Industry",
    issuer: "CommITs Technical Assembly, PUP QC",
    year: "2026",
    image: "/Webinar-Career-Guidance_Jan10_E-Certificate_page-0001.jpg",
    description:
      "Executive seminar exploring enterprise AI disruption, LLM deployment architectures, and developer roles in modern tech.",
  },
];

export default function Certificates() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>(CERTIFICATES[0].id);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(CERTIFICATES[0].id);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const { stop, start } = useSmoothScroll();

  const selectedIndex = Math.max(
    0,
    CERTIFICATES.findIndex((c) => c.id === selectedId)
  );
  const activeCert = CERTIFICATES[selectedIndex] ?? CERTIFICATES[0];

  const stepFullscreen = (delta: -1 | 1) => {
    const nextIdx = (selectedIndex + delta + CERTIFICATES.length) % CERTIFICATES.length;
    setSelectedId(CERTIFICATES[nextIdx].id);
  };

  useEffect(() => {
    if (fullscreenOpen) stop();
    else start();
  }, [fullscreenOpen, stop, start]);

  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullscreenOpen(false);
      } else if (e.key === "ArrowRight") {
        const nextIdx = (selectedIndex + 1) % CERTIFICATES.length;
        setSelectedId(CERTIFICATES[nextIdx].id);
      } else if (e.key === "ArrowLeft") {
        const nextIdx = (selectedIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length;
        setSelectedId(CERTIFICATES[nextIdx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenOpen, selectedIndex]);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(".cert-row-reveal", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.05,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="credentials"
      ref={sectionRef}
      className="min-h-dvh lg:h-dvh flex flex-col justify-center py-10 lg:py-6 bg-[var(--bg)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-6">
        {/* Header */}
        <div className="space-y-1.5">
          <span className="text-eyebrow text-[var(--accent)]">Credentials</span>
          <h2 className="text-h2 text-[var(--text)] tracking-tight">
            Recognitions and certifications
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-[54ch] leading-relaxed">
            Hover or select any credential to inspect its verified certificate live without leaving
            the page.
          </p>
        </div>

        {/* ================================================================
            SPLIT-PANE LIVE CREDENTIAL INSPECTOR (Desktop) + INLINE ACCORDION (Mobile)
           ================================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 7 Cols: Credential Index Rows */}
          <div className="lg:col-span-7 border-y border-dashed border-[var(--line)] divide-y divide-dashed divide-[var(--line)]">
            {CERTIFICATES.map((cert) => {
              const isSelected = cert.id === selectedId;
              const isMobileExpanded = expandedMobileId === cert.id;

              return (
                <div key={cert.id} className="cert-row-reveal">
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedId(cert.id)}
                    onFocus={() => setSelectedId(cert.id)}
                    onClick={() => {
                      setSelectedId(cert.id);
                      setExpandedMobileId((prev) => (prev === cert.id ? null : cert.id));
                    }}
                    className={`group relative w-full text-left py-2.5 sm:py-3 px-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected ? "bg-[var(--bg-raised)]" : "hover:bg-[var(--bg-raised)]/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 bottom-0 left-0 w-[3px] bg-[var(--accent)] origin-top transition-transform duration-200 ${
                        isSelected ? "scale-y-100" : "scale-y-0 group-hover:scale-y-75"
                      }`}
                    />

                    <div className="flex items-start gap-3.5 min-w-0">
                      <span
                        className={`text-xs font-bold tabular-nums pt-0.5 transition-colors ${
                          isSelected
                            ? "text-[var(--highlight)]"
                            : "text-[var(--text-faint)] group-hover:text-[var(--highlight)]"
                        }`}
                      >
                        {cert.index}
                      </span>

                      <div className="min-w-0 space-y-0.5">
                        <div
                          className={`text-sm sm:text-base font-semibold tracking-tight transition-colors ${
                            isSelected
                              ? "text-[var(--accent)]"
                              : "text-[var(--text)] group-hover:text-[var(--accent)]"
                          }`}
                        >
                          {cert.title}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {cert.issuer} ·{" "}
                          <span className="tabular-nums text-[var(--text-faint)]">
                            {cert.year}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                      <span className="hidden lg:inline">
                        {isSelected ? "Inspecting" : "Preview →"}
                      </span>
                      <span className="lg:hidden">
                        {isMobileExpanded ? "Hide −" : "View +"}
                      </span>
                    </span>
                  </button>

                  {/* Mobile Inline Accordion Preview (< lg) */}
                  <AnimatePresence initial={false}>
                    {isMobileExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: ease.out }}
                        className="lg:hidden overflow-hidden bg-[var(--bg-raised)] border-t border-dashed border-[var(--line)]"
                      >
                        <div className="p-4 space-y-3">
                          <div className="relative aspect-[4/3] w-full border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)]">
                            <Image
                              src={cert.image}
                              alt={cert.title}
                              fill
                              sizes="(max-width: 1024px) 100vw, 500px"
                              className="object-contain"
                            />
                          </div>
                          <p className="text-xs text-[var(--text-body)] leading-relaxed">
                            {cert.description}
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(cert.id);
                                setFullscreenOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] cursor-pointer"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                              <span>Fullscreen</span>
                            </button>
                            <a
                              href={cert.image}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                            >
                              Open raw asset ↗
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right 5 Cols: Desktop Live Preview Plate */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="group relative border border-dashed border-[var(--line-strong)] bg-[var(--bg-raised)] p-4 space-y-3.5">
              <CornerTicks />

              <div className="flex items-center justify-between gap-3 border-b border-dashed border-[var(--line)] pb-2.5">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                    Certificate Preview · {activeCert.index}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text)] truncate mt-0.5">
                    {activeCert.title}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--highlight)]">
                  {activeCert.year}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCert.id}
                  initial={{ opacity: 0.35, clipPath: "inset(0 0 14% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.28, ease: ease.out }}
                  className="space-y-3"
                >
                  <div
                    onClick={() => setFullscreenOpen(true)}
                    className="relative aspect-[4/3] max-h-[38vh] w-full overflow-hidden border border-dashed border-[var(--line)] bg-[var(--bg-sunken)] cursor-pointer"
                  >
                    <Image
                      src={activeCert.image}
                      alt={activeCert.title}
                      fill
                      sizes="520px"
                      className="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <p className="text-xs text-[var(--text-body)] line-clamp-2 leading-relaxed">
                    {activeCert.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="pt-2.5 border-t border-dashed border-[var(--line)] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="group inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <KineticText>Inspect Fullscreen</KineticText>
                </button>

                <a
                  href={activeCert.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <KineticText>Raw Asset</KineticText>
                  <KineticArrow />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Fullscreen Zoom Sheet (opened only on request) */}
      <AnimatePresence>
        {fullscreenOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFullscreenOpen(false)}
            className="fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-8"
            style={{ backgroundColor: "var(--scrim-strong)" }}
            data-lenis-prevent
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto w-full max-w-5xl flex items-center justify-between gap-4 border-b border-dashed border-[var(--line)] pb-4"
            >
              <div>
                <div className="text-eyebrow text-[var(--accent)]">
                  {activeCert.category} · {activeCert.year} · {activeCert.index}/0{CERTIFICATES.length}
                </div>
                <h3 className="text-h3 text-[var(--text)] mt-1">{activeCert.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepFullscreen(-1)}
                  aria-label="Previous certificate"
                  className="w-9 h-9 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFullscreen(1)}
                  aria-label="Next certificate"
                  className="w-9 h-9 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(false)}
                  className="px-3 py-2 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative mx-auto w-full max-w-5xl flex-1 my-4 border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)]"
            >
              <Image
                src={activeCert.image}
                alt={activeCert.title}
                fill
                sizes="1024px"
                className="object-contain p-2 sm:p-4"
              />
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto w-full max-w-5xl flex items-center justify-between gap-4 text-xs text-[var(--text-muted)] border-t border-dashed border-[var(--line)] pt-3"
            >
              <span>Issued by {activeCert.issuer}</span>
              <a
                href={activeCert.image}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
              >
                Open raw asset ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

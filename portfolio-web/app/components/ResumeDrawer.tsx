"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Download, ExternalLink } from "lucide-react";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { ease, dur } from "../lib/motion";

interface ResumeContextType {
  openResume: () => void;
  closeResume: () => void;
}

const ResumeContext = createContext<ResumeContextType>({
  openResume: () => {},
  closeResume: () => {},
});

export const useResumeViewer = () => useContext(ResumeContext);

export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"pdf" | "structured">("pdf");
  const { stop, start } = useSmoothScroll();

  const openResume = useCallback(() => setIsOpen(true), []);
  const closeResume = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (isOpen) stop();
    else start();
  }, [isOpen, stop, start]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeResume();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [isOpen, closeResume]);

  return (
    <ResumeContext.Provider value={{ openResume, closeResume }}>
      {children}

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: ease.out }}
              onClick={closeResume}
              className="fixed inset-0 z-50"
              style={{ backgroundColor: "var(--scrim)" }}
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="E-jay P. Detera Resume Viewer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: dur.drawer, ease: ease.out }}
              className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[700px] lg:w-[880px] bg-[var(--bg)] border-l border-dashed border-[var(--line-strong)] flex flex-col"
              data-lenis-prevent
            >
              {/* Top Sticky Bar */}
              <div className="px-4 sm:px-7 py-3 min-h-16 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[var(--line)] bg-[var(--bg)] shrink-0">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-[var(--accent)]" />
                  <div>
                    <div className="text-eyebrow text-[var(--accent)]">CURRICULUM VITAE</div>
                    <div className="text-xs font-semibold text-[var(--text)] mt-0.5">
                      E-jay P. Detera · Updated Sync
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* View Toggle */}
                  <div className="flex border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)]">
                    <button
                      type="button"
                      onClick={() => setViewMode("pdf")}
                      className={`px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        viewMode === "pdf"
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("structured")}
                      className={`px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        viewMode === "structured"
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      Quick Read
                    </button>
                  </div>

                  <a
                    href="/E-jay-Detera-Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">New Tab</span>
                  </a>

                  <button
                    type="button"
                    autoFocus
                    onClick={closeResume}
                    className="px-3 py-1.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    Close [ESC]
                  </button>
                </div>
              </div>

              {/* Main Body: Embedded PDF or Structured Quick-Read View */}
              <div className="flex-1 overflow-y-auto bg-[var(--bg-sunken)]">
                {viewMode === "pdf" ? (
                  <div className="w-full h-full flex flex-col">
                    <iframe
                      src="/E-jay-Detera-Resume.pdf#toolbar=0&navpanes=0&view=FitH"
                      title="E-jay P. Detera Resume PDF"
                      className="w-full flex-1 min-h-[520px] border-0 bg-[#1a1917]"
                    />
                  </div>
                ) : (
                  <div className="p-6 sm:p-8 max-w-3xl mx-auto space-y-6 text-xs sm:text-sm text-[var(--text-body)]">
                    <div className="border-b border-dashed border-[var(--line)] pb-4 space-y-1">
                      <h3 className="text-h3 text-[var(--text)]">E-JAY P. DETERA</h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        0991 415 9183 · Montalban, Rizal, Philippines · edetera41@gmail.com
                      </p>
                      <p className="text-xs text-[var(--accent)]">
                        linkedin.com/in/e-jay-detera-56221532b · github.com/ejay-detera · yaje-portfolio.vercel.app
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-eyebrow text-[var(--accent)]">Summary</div>
                      <p className="leading-relaxed">
                        BSIT student at PUP with 3+ years of building web, desktop, mobile, and
                        AI-powered systems through academic, hackathon, personal, and client
                        projects. Currently co-leading software development at GDG on Campus PUP
                        with 11 shipped systems. Open to full-stack engineering roles, internships,
                        and technical contracts.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-eyebrow text-[var(--accent)]">Key Projects</div>
                      <ul className="space-y-2 border-l border-dashed border-[var(--line-strong)] pl-4">
                        <li>
                          <strong className="text-[var(--text)]">CMS</strong> — Enterprise capstone
                          contract platform with microservices, diagnostic/predictive AI analytics,
                          playbook risk checks, vendor suggestions, monorepo setup, CI/CD, and Azure
                          deployment.
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">I-Ligpit</strong> — Offline Windows
                          desktop file organizer actively used by real users to sort Downloads and
                          Screenshots using PDF text, Windows OCR, SHA-256 duplicate checks, undo,
                          and a Three.js 3D mascot.
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Talaan</strong> — Handwritten
                          ledger photo-to-record app (started at a Meta hackathon on Meta Muse
                          Glimmer, migrated to Gemini) with inventory, printable restock lists,
                          creditor SMS/email, P&amp;L analytics, hardened auth, and encrypted backups.
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Floodguard</strong> — Real-time
                          flood telemetry dashboards, advisories, and offline SOS beaconing powered
                          by live PAGASA API streams on Next.js &amp; Supabase.
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">ReliefChain</strong> — Cross-platform
                          humanitarian aid app (React Native + Next.js on Supabase) enabling
                          recipient choice via near-zero-fee Stellar SDK disbursements.
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <div className="text-eyebrow text-[var(--accent)]">Leadership Experience</div>
                      <ul className="space-y-2.5 border-l border-dashed border-[var(--line-strong)] pl-4">
                        <li>
                          <strong className="text-[var(--text)]">Software Development Co-Lead</strong> — Google Developer Groups on Campus PUP · Organizational Role{" "}
                          <span className="text-[var(--highlight)] tabular-nums">(Oct 2026 – Present)</span>
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Frontend Developer Lead</strong> — Commonwealth Information Technology · Organizational Role{" "}
                          <span className="text-[var(--text-muted)] tabular-nums">(Aug 2025 – Oct 2026)</span>
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Web Development Cadet</strong> — Google Developers Group · Organizational Role{" "}
                          <span className="text-[var(--text-muted)] tabular-nums">(Nov 2024 – Nov 2026)</span>
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Associate Esports Director for MLBB</strong> — Siklaw Esports · Organizational Role{" "}
                          <span className="text-[var(--text-muted)] tabular-nums">(Nov 2025 – Jun 2026)</span>
                        </li>
                        <li>
                          <strong className="text-[var(--text)]">Freelance Developer</strong> — Freelance{" "}
                          <span className="text-[var(--text-muted)] tabular-nums">(Aug 2025 – Feb 2026)</span>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="text-eyebrow text-[var(--accent)]">Education</div>
                      <p>
                        <strong className="text-[var(--text)]">Polytechnic University of the Philippines – Quezon City Campus</strong> — BS Information Technology (2023 – 2027)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-eyebrow text-[var(--accent)]">Technical Skills</div>
                      <p>
                        TypeScript · JavaScript · Rust · PHP · Python · C# · Dart · SQL · Next.js ·
                        React · Vue · Tauri v2 · React Native · Flutter · Tailwind CSS · Three.js ·
                        Laravel · Node.js · PostgreSQL · pgvector · MySQL · MSSQL · MongoDB ·
                        Supabase · SQLite · Database Normalization (ERD) · Gemini API · Prompt
                        Engineering · Stellar SDK · Brevo · Docker · Azure · GitHub Actions · Nginx ·
                        Mabl QA
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-eyebrow text-[var(--accent)]">Certifications &amp; Hackathons</div>
                      <p>
                        AI Ready ASEAN Youth Challenge (2026) · Prompt Like an Engineer — Cisco
                        Networking Academy (Dec 2026) · ASEAN AI Hackathon 2026 Workshop 1 · P2A
                        ASEAN Virtual Hackathon (2025 – 2026) · ICIP Cybersecurity (2025) · Mabl QA
                        (2025) · Cisco Intro to Cybersecurity (2024)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Bottom Download Bar */}
              <div className="px-4 sm:px-7 py-3.5 border-t border-dashed border-[var(--line)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  1-Page ATS Edition · PDF & DOCX
                </span>

                <div className="flex items-center gap-3 ml-auto">
                  <a
                    href="/E-jay-Detera-Resume.docx"
                    download="E-jay-Detera-Resume.docx"
                    className="group inline-flex items-center gap-2 px-4 py-2 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <KineticText>DOCX</KineticText>
                  </a>

                  <a
                    href="/E-jay-Detera-Resume.pdf"
                    download="E-jay-Detera-Resume.pdf"
                    className="group inline-flex items-center gap-2 px-5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <KineticText>Download PDF</KineticText>
                    <KineticArrow glyph="↓" />
                  </a>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </ResumeContext.Provider>
  );
}

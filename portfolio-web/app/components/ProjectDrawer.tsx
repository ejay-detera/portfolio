"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Layers, Cpu, FolderGit2 } from "lucide-react";
import { KineticText, KineticArrow } from "./KineticPrimitives";
import { ease, dur } from "../lib/motion";
import type { Project } from "./Projects";

interface ProjectDrawerProps {
  project: Project | null;
  projects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

export default function ProjectDrawer({
  project,
  projects,
  onClose,
  onSelectProject,
}: ProjectDrawerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const currentIdx = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const totalCount = projects.length;

  const handleStep = (delta: -1 | 1) => {
    if (currentIdx === -1 || totalCount === 0) return;
    const nextIdx = (currentIdx + delta + totalCount) % totalCount;
    onSelectProject(projects[nextIdx]);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        if (currentIdx !== -1 && totalCount > 1) {
          onSelectProject(projects[(currentIdx + 1) % totalCount]);
        }
      } else if (e.key === "ArrowLeft") {
        if (currentIdx !== -1 && totalCount > 1) {
          onSelectProject(projects[(currentIdx - 1 + totalCount) % totalCount]);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, currentIdx, totalCount, projects, onClose, onSelectProject]);

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Flat high-contrast scrim (no backdrop-filter blur lag) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: ease.out }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: "var(--scrim)" }}
          />

          {/* Edge-Docked Full-Height Project Details Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} — System Details`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: dur.drawer, ease: ease.out }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[620px] lg:w-[740px] bg-[var(--bg)] border-l border-dashed border-[var(--line-strong)] flex flex-col"
            data-lenis-prevent
          >
            {/* Top Sticky Control Rail */}
            <div className="px-5 sm:px-8 h-16 flex items-center justify-between gap-4 border-b border-dashed border-[var(--line)] bg-[var(--bg)] shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-eyebrow text-[var(--accent)]">DOSSIER</span>
                <span className="text-xs font-semibold tabular-nums text-[var(--highlight)]">
                  {String(currentIdx + 1).padStart(2, "0")} / {String(totalCount).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={totalCount <= 1}
                  aria-label="Previous system"
                  className="w-9 h-9 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={totalCount <= 1}
                  aria-label="Next system"
                  className="w-9 h-9 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 px-3 py-2 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>
            </div>

            {/* Scrollable Body with AnimatePresence cross-wipe on system switch */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: ease.out }}
                  className="space-y-6"
                >
                  {/* System Header */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-eyebrow text-[var(--accent)]">
                      <span>{project.category}</span>
                      <span className="text-[var(--line-strong)]">·</span>
                      <span className="tabular-nums text-[var(--highlight)]">{project.index}</span>
                    </div>
                    <h3 className="text-h2 text-[var(--text)] tracking-tight">
                      {project.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--text-muted)]">
                      {project.subtitle}
                    </p>
                  </div>

                  {/* Masked Screenshot Plate */}
                  <motion.div
                    initial={{ clipPath: "inset(0 0 18% 0)" }}
                    animate={{ clipPath: "inset(0 0 0% 0)" }}
                    transition={{ duration: 0.45, ease: ease.out }}
                    className="relative aspect-[16/10] w-full overflow-hidden border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)]"
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 700px"
                      className={project.imageContain ? "object-contain" : "object-cover object-top"}
                    />
                  </motion.div>

                  {/* 3-Cell Dashed Spec Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 border border-dashed border-[var(--line)] divide-y sm:divide-y-0 sm:divide-x divide-dashed divide-[var(--line)] bg-[var(--bg-sunken)]">
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-faint)]">
                        <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Domain</span>
                      </div>
                      <div className="text-xs font-medium text-[var(--text)]">{project.category}</div>
                    </div>
                    <div className="p-3.5 space-y-1 sm:col-span-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-faint)]">
                        <Cpu className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Stack</span>
                      </div>
                      <div className="text-xs font-medium text-[var(--text)]">
                        {project.tech.join(", ")}
                      </div>
                    </div>
                  </div>

                  {/* Engineering Narrative */}
                  <div className="space-y-2.5">
                    <h4 className="text-eyebrow text-[var(--text-muted)]">
                      SYSTEM OVERVIEW & ENGINEERING
                    </h4>
                    <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                      {project.longDescription}
                    </p>
                  </div>

                  {/* Numbered Key Highlights */}
                  <div className="space-y-3 pt-4 border-t border-dashed border-[var(--line)]">
                    <h4 className="text-eyebrow text-[var(--text-muted)]">
                      KEY ENGINEERING HIGHLIGHTS
                    </h4>
                    <ul className="divide-y divide-dashed divide-[var(--line)] border-y border-dashed border-[var(--line)]">
                      {project.highlights.map((item, i) => (
                        <li
                          key={i}
                          className="py-3 flex items-start gap-3 text-xs sm:text-sm text-[var(--text-body)] leading-relaxed"
                        >
                          <span className="text-xs font-semibold tabular-nums text-[var(--accent)] pt-0.5 shrink-0">
                            0{i + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sticky Bottom Repository & Shortcut Footer */}
            <div className="px-5 sm:px-8 py-4 border-t border-dashed border-[var(--line)] bg-[var(--bg-sunken)] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                <FolderGit2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>← → Step · ESC Close</span>
              </span>

              <div className="flex flex-wrap items-center gap-3 ml-auto">
                {project.liveLink && (
                  <a
                    href={project.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-4 py-2.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <KineticText>Live Site</KineticText>
                    <KineticArrow />
                  </a>
                )}
                {project.githubMobileLink && (
                  <a
                    href={project.githubMobileLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-4 py-2.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <KineticText>Mobile Repo</KineticText>
                    <KineticArrow />
                  </a>
                )}
                {project.githubLink && (
                  <a
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <KineticText>View Repository</KineticText>
                    <KineticArrow />
                  </a>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

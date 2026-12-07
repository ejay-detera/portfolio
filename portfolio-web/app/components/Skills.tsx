"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Stack } from "@lucasmarkes/hairline/react";
import { CornerTicks } from "./KineticPrimitives";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SKILL_GROUPS = [
  {
    index: "01",
    title: "Frontend Web",
    skills: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5 & CSS3"],
  },
  {
    index: "02",
    title: "Mobile & Cross-Platform",
    skills: ["React Native", "Flutter", "Dart", "Mobile UI Patterns", "Offline-First Sync"],
  },
  {
    index: "03",
    title: "Backend & Systems",
    skills: ["Laravel", "PHP", "Node.js", "C# (.NET / WinForms)", "Python", "REST APIs"],
  },
  {
    index: "04",
    title: "Databases & Storage",
    skills: ["PostgreSQL", "MySQL", "MSSQL", "Supabase", "SQLite", "Database Normalization (ERD)"],
  },
  {
    index: "05",
    title: "AI & Blockchain SDKs",
    skills: ["Google Gemini API", "Prompt Engineering", "NLP Processing", "Stellar SDK", "PAGASA Telemetry API"],
  },
  {
    index: "06",
    title: "Infrastructure & Tooling",
    skills: ["Git & GitHub", "Docker", "Nginx", "Figma", "Postman", "Mabl Automated QA"],
  },
];

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const [stackReadout, setStackReadout] = useState("FRAME 01");

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(".skill-card-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.055,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".skills-matrix",
          start: "top 82%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="py-16 sm:py-24 lg:py-28 bg-[var(--bg-raised)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Header Split: Title & Narrative + Hairline Call-Stack Figure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-eyebrow text-[var(--accent)]">/ MY SKILLS</span>
            <h2 className="text-h2 text-[var(--text)] tracking-tight">
              Full-stack capability matrix
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-[52ch] leading-relaxed">
              Every tool below has shipped inside production, hackathon, or commissioned systems —
              organized transparently without hidden carousel panels.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="group relative border border-dashed border-[var(--line)] bg-[var(--bg-raised)] p-4 hairline-surface-raised">
              <CornerTicks />
              <div className="flex items-center justify-between pb-2 border-b border-dashed border-[var(--line)] text-[10px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-[var(--accent)]">CALL STACK // 05 FRAMES</span>
                <span className="tabular-nums text-[var(--highlight)]">{stackReadout}</span>
              </div>
              <div className="max-w-[260px] mx-auto py-1">
                <Stack
                  play
                  intensity={0.62}
                  theme="dark"
                  label="Interactive five-layer isometric call stack diagram"
                  onRead={(t) => setStackReadout(t.toUpperCase())}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3x2 Dashed Capability Matrix */}
        <div className="skills-matrix grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-dashed border-[var(--line)] gap-[1px] bg-[var(--line)]/45">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              className="skill-card-reveal group relative p-6 sm:p-8 space-y-5 bg-[var(--bg-raised)] hover:bg-[var(--bg)] transition-colors"
            >
              <CornerTicks />

              {/* Animated top accent trace line */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
              />

              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--line)] pb-3">
                <h3 className="text-h3 text-[var(--text)] tracking-tight group-hover:text-[var(--accent)] transition-colors">
                  {group.title}
                </h3>
                <span className="text-xs font-bold tabular-nums text-[var(--text-faint)] group-hover:text-[var(--highlight)] transition-colors">
                  {group.index}
                </span>
              </div>

              <ul className="space-y-2.5">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] group-hover:text-[var(--text-body)] transition-all duration-200 hover:translate-x-1 hover:text-[var(--text)]"
                  >
                    <span className="w-1.5 h-[1px] bg-[var(--accent)]/60 group-hover:w-2.5 group-hover:bg-[var(--accent)] transition-all duration-200" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

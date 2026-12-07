"use client";

import { useRef } from "react";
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

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(".skill-card-reveal", {
        y: 14,
        duration: 0.65,
        stagger: 0.045,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".skills-matrix",
          start: "top 85%",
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
      className="min-h-dvh flex flex-col justify-center py-16 sm:py-20 lg:py-24 lg:pl-[76px] bg-[var(--bg)] border-b border-dashed border-[var(--line-strong)]/60"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-8 lg:space-y-10">
        {/* Header Split: Title & Narrative + Free-Floating Hairline Call-Stack Figure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-eyebrow text-[var(--accent)]">Skills</span>
            <h2 className="text-h2 text-[var(--text)] tracking-tight">
              Full-stack capability matrix
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-[52ch] leading-relaxed">
              Every tool below has shipped inside production, hackathon, or commissioned systems —
              organized transparently without hidden carousel panels.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px] hairline-surface-base">
              <Stack
                play
                intensity={0.62}
                theme="dark"
                label="Interactive five-layer isometric call stack diagram"
              />
            </div>
          </div>
        </div>

        {/* 3x2 Dashed Capability Matrix */}
        <div className="skills-matrix grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-dashed border-[var(--line-strong)]/65 gap-[1px] bg-[var(--line-strong)]/35">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              className="skill-card-reveal group relative hover:z-20 p-6 sm:p-7 space-y-4 bg-[var(--bg)] hover:bg-[var(--bg-raised)] hover:-translate-y-2 hover:shadow-[0_22px_42px_-12px_rgba(0,0,0,0.78),0_0_0_1px_var(--accent)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:hover:translate-y-0"
            >
              <CornerTicks />

              {/* Animated top accent trace line */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
              />

              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--line)] group-hover:border-[var(--accent)]/40 pb-3 transition-colors duration-300">
                <h3 className="text-h3 text-[var(--text)] tracking-tight group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all duration-300 ease-out">
                  {group.title}
                </h3>
                <span className="text-xs font-bold tabular-nums text-[var(--highlight)] transition-transform duration-300 group-hover:-translate-y-0.5">
                  {group.index}
                </span>
              </div>

              <ul className="space-y-2.5">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="group/item flex items-center gap-2.5 text-sm text-[var(--text-muted)] group-hover:text-[var(--text-body)] hover:translate-x-2 hover:text-[var(--highlight)] transition-all duration-200 ease-out"
                  >
                    <span className="w-1.5 h-[1px] shrink-0 bg-[var(--accent)]/60 group-hover:w-3 group-hover:bg-[var(--accent)] group-hover/item:w-4 group-hover/item:bg-[var(--highlight)] transition-all duration-200" />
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

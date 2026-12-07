"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Branches } from "@lucasmarkes/hairline/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Milestone {
  id: string;
  role: string;
  organization: string;
  employmentType?: string;
  period: string;
  location: string;
  current?: boolean;
  description: string[];
  skills: string[];
}

const MILESTONES: Milestone[] = [
  {
    id: "gdg-colead",
    role: "Software Development Co-Lead",
    organization: "Google Developer Groups on Campus PUP",
    employmentType: "Full-time",
    period: "Oct 2026 – Present",
    location: "Manila, National Capital Region, Philippines · Hybrid",
    current: true,
    description: [
      "Co-leading the Software team at GDG on Campus PUP across student engineering tracks.",
      "Mentor and oversee web development cadets, propose and manage chapter activities, and teach technical study jams to help students grow as developers.",
    ],
    skills: ["Leadership", "Software Development", "Technical Mentorship"],
  },
  {
    id: "cit-lead",
    role: "Frontend Developer Lead",
    organization: "Commonwealth Information Technology",
    employmentType: "Full-time",
    period: "Aug 2025 – Oct 2026",
    location: "Quezon City, National Capital Region, Philippines · On-site",
    current: false,
    description: [
      "Served as Frontend Lead for a system development project, handling UI implementation and architecture.",
      "Coordinated closely with the engineering team to deliver a functional, maintainable, and user-friendly application.",
    ],
    skills: ["Web Development", "Software Development", "Frontend Architecture"],
  },
  {
    id: "gdg-cadet",
    role: "Web Development Cadet",
    organization: "Google Developers Group",
    employmentType: "Full-time",
    period: "Nov 2024 – Oct 2026",
    location: "Quezon City, National Capital Region, Philippines · Remote",
    current: false,
    description: [
      "Participated actively in community Study Jams covering modern full-stack workflows.",
      "Refined practical web and software development skills using curated engineering resources and peer code reviews.",
    ],
    skills: ["Web Development", "Software Development"],
  },
  {
    id: "siklaw",
    role: "Associate Esports Director for MLBB",
    organization: "Siklaw Esports",
    employmentType: "Full-time",
    period: "Nov 2025 – Jun 2026",
    location: "Quezon City, National Capital Region, Philippines · On-site",
    current: false,
    description: [
      "Served as analyst and coach for the competitive Mobile Legends: Bang Bang roster.",
      "Facilitated and oversaw structured tryouts evaluating 50 participating players across team synergy and strategy.",
    ],
    skills: ["Leadership", "Strategic Analysis", "Team Operations"],
  },
  {
    id: "freelance",
    role: "Freelance Developer",
    organization: "Freelance",
    employmentType: "Freelance",
    period: "Aug 2025 – Feb 2026",
    location: "Philippines · Remote",
    current: false,
    description: [
      "Developed full-stack modules using Next.js and relational database backends.",
      "Built responsive frontend interfaces across multiple client capstone systems delivered on schedule.",
    ],
    skills: ["Next.js", "Web Development", "Full-Stack Systems"],
  },
  {
    id: "pupqc",
    role: "Bachelor of Science in Information Technology (BSIT)",
    organization: "Polytechnic University of the Philippines – Quezon City Campus",
    employmentType: "Education",
    period: "2023 – 2027",
    location: "Quezon City, National Capital Region, Philippines",
    current: false,
    description: [
      "Coursework focused on database management systems, software engineering, cloud architecture, and systems analysis.",
      "Active developer and competitor across national and ASEAN regional hackathons.",
    ],
    skills: ["Database Modeling", "Software Engineering", "Systems Analysis"],
  },
];

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(".exp-row-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".exp-ledger",
          start: "top 82%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="min-h-dvh lg:h-dvh flex flex-col justify-center py-10 lg:py-6 bg-[var(--bg-raised)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-3.5 lg:space-y-4">
        {/* Header Split: Title & Narrative + Free-Floating Hairline Branches Figure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 space-y-1.5">
            <span className="text-eyebrow text-[var(--accent)]">Experience & Education</span>
            <h2 className="text-h2 text-[var(--text)] tracking-tight">
              Where I&apos;ve contributed
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-[54ch] leading-relaxed">
              Technical leadership, frontend engineering, freelance delivery, and community
              mentorship alongside BSIT studies at PUP Quezon City.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[260px] lg:max-w-[min(100%,23vh)] hairline-surface-raised">
              <Branches
                play
                intensity={0.62}
                theme="dark"
                label="Interactive isometric git commit branch diagram"
              />
            </div>
          </div>
        </div>

        {/* 3x2 Dashed Experience & Education Matrix (All 6 fit cleanly inside 100dvh) */}
        <div className="exp-ledger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-dashed border-[var(--line)] gap-[1px] bg-[var(--line)]/45">
          {MILESTONES.map((item, idx) => (
            <article
              key={item.id}
              className="exp-row-reveal group relative p-3.5 sm:p-4 flex flex-col justify-between gap-2 bg-[var(--bg-raised)] hover:bg-[var(--bg)] transition-colors"
            >
              {/* Animated Top Accent Bar */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
              />

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-[var(--text-muted)]">
                    {item.period}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.current && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--highlight)]">
                        <span className="w-2 h-2 rounded-full bg-[var(--highlight)]" />
                        Current
                      </span>
                    )}
                    <span className="font-bold tabular-nums text-[var(--text-faint)] group-hover:text-[var(--highlight)] transition-colors">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--text)] tracking-tight group-hover:text-[var(--accent)] transition-colors leading-snug">
                    {item.role}
                  </h3>
                  <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5">
                    {item.organization}
                  </p>
                  <p className="text-[11px] text-[var(--text-faint)] mt-0.5">
                    {item.location}
                  </p>
                </div>

                <ul className="space-y-1.5">
                  {item.description.slice(0, 2).map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2 text-xs text-[var(--text-body)] leading-relaxed line-clamp-2"
                    >
                      <span className="text-[var(--accent)] select-none">—</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-dashed border-[var(--line)] text-[11px] text-[var(--text-faint)] truncate">
                {item.skills.join(" · ")}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

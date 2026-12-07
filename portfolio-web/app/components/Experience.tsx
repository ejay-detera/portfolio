"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Branches } from "@lucasmarkes/hairline/react";
import { CornerTicks } from "./KineticPrimitives";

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
  const [branchReadout, setBranchReadout] = useState("MAIN");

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
      className="py-16 sm:py-24 lg:py-28 bg-[var(--bg)] border-b border-dashed border-[var(--line)] overflow-hidden"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Header Split: Title & Narrative + Hairline Branches Figure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-eyebrow text-[var(--accent)]">/ EXPERIENCE & EDUCATION</span>
            <h2 className="text-h2 text-[var(--text)] tracking-tight">
              Where I&apos;ve contributed
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-[54ch] leading-relaxed">
              Technical leadership, frontend engineering, freelance full-stack delivery, and
              community mentorship alongside BSIT studies at PUP Quezon City.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="group relative border border-dashed border-[var(--line)] bg-[var(--bg)] p-4 hairline-surface-base">
              <CornerTicks />
              <div className="flex items-center justify-between pb-2 border-b border-dashed border-[var(--line)] text-[10px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-[var(--accent)]">TIMELINE // COMMIT GRAPH</span>
                <span className="tabular-nums text-[var(--highlight)]">{branchReadout}</span>
              </div>
              <div className="max-w-[260px] mx-auto py-1">
                <Branches
                  play
                  intensity={0.62}
                  theme="dark"
                  label="Interactive isometric git commit branch diagram"
                  onRead={(t) => setBranchReadout(t.toUpperCase())}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dashed Timeline Ledger */}
        <div className="exp-ledger border-y border-dashed border-[var(--line)] divide-y divide-dashed divide-[var(--line)]">
          {MILESTONES.map((item, idx) => (
            <article
              key={item.id}
              className="exp-row-reveal group relative py-7 sm:py-9 px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 items-start hover:bg-[var(--bg-raised)] transition-colors"
            >
              {/* Animated Left Accent Bar */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 w-[3px] bg-[var(--accent)] origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out"
              />

              {/* Left Column: Index + Period + Current Dot */}
              <div className="md:col-span-4 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold tabular-nums text-[var(--text-faint)] group-hover:text-[var(--highlight)] transition-colors">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-[var(--text)]">
                    {item.period}
                  </span>
                </div>

                {item.current && (
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--highlight)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--highlight)] shrink-0" />
                    <span>Current Role</span>
                  </div>
                )}

                <div className="text-xs text-[var(--text-faint)] leading-snug">
                  {item.location}
                </div>
              </div>

              {/* Right Column: Role, Org, Description & Domain */}
              <div className="md:col-span-8 space-y-3.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="text-h3 text-[var(--text)] tracking-tight group-hover:text-[var(--accent)] transition-colors">
                      {item.role}
                    </h3>
                    {item.employmentType && (
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-faint)]">
                        · {item.employmentType}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-muted)] font-medium">
                    {item.organization}
                  </p>
                </div>

                <ul className="space-y-2">
                  {item.description.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-body)] leading-relaxed"
                    >
                      <span className="text-[var(--accent)] select-none mt-0.5">—</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-1 text-xs text-[var(--text-faint)]">
                  <span className="text-[var(--text-muted)] font-medium">Focus: </span>
                  <span>{item.skills.join(", ")}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

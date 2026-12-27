"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Layers, Cpu, GitBranch, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import { spring, ease } from "../lib/motion";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { KineticText, KineticArrow, CornerTicks } from "./KineticPrimitives";
import WorkArchitectureFigure, { type WorkFilter } from "./WorkArchitectureFigure";
import ProjectDrawer from "./ProjectDrawer";
import FilmGrainOverlay from "./FilmGrainOverlay";

export interface Project {
  id: string;
  index: string;
  title: string;
  category: "Hackathon Systems" | "School Works" | "Commissions" | "Personal Projects";
  filterCategory: "Hackathon" | "School" | "Commissions" | "Personal";
  subtitle: string;
  description: string;
  longDescription: string;
  highlights: string[];
  tech: string[];
  image: string;
  imageContain?: boolean;
  githubLink?: string;
  githubMobileLink?: string;
  liveLink?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "cms",
    index: "01",
    title: "CMS",
    category: "School Works",
    filterCategory: "School",
    subtitle: "Enterprise Contract Management System",
    description:
      "Microservice contract platform with AI analytics, playbook risk checks, and vendor suggestions. Led a 4-person capstone team.",
    longDescription:
      "Enterprise capstone contract management system built as a monorepo with separate contract and vendor microservices. Developed by a 4-person team (lead full-stack developer, one full-stack developer, and two on PM, QA, and documentation). Built the core emerging tech features—diagnostic and predictive AI analytics, playbook-based contract risk assessment, and AI vendor suggestions—while handling repo and monorepo setup, task assignment, PR reviews, debugging, industry integrations, CI/CD, Azure deployment, and technical support.",
    highlights: [
      "Diagnostic and predictive AI analytics, playbook clause risk assessment, and AI vendor suggestions",
      "4-person team, lead full-stack developer: monorepo setup, task delegation, PR reviews, and integrations",
      "Microservice architecture with Docker, GitHub Actions CI/CD, and Azure cloud deployment",
    ],
    tech: ["Laravel", "Vue", "MySQL", "pgvector", "MongoDB", "Gemini", "Docker", "Azure", "GitHub Actions"],
    image: "/cms.png",
  },
  {
    id: "talaan",
    index: "02",
    title: "Talaan",
    category: "Personal Projects",
    filterCategory: "Personal",
    subtitle: "Photo-to-Ledger App for Sari-Sari Stores",
    description:
      "Solo build started at a Meta hackathon. Scans ledger photos into records with inventory, creditor SMS/email, restock list, and encrypted backups.",
    longDescription:
      "Solo personal project originally built for a Meta hackathon with Meta Muse Glimmer, later migrated to Gemini after the hackathon. Turns photos of handwritten store ledgers into structured records, paired with inventory management, printable restock/grocery checklists, profit-and-loss analytics, and SMS/email reminders for creditors. Later extended for coursework with automated encrypted backups, disaster recovery, and stronger authentication.",
    highlights: [
      "Photo-to-ledger extraction originally on Meta Muse Glimmer, migrated to Gemini with fallback",
      "Inventory tracking, printable restock checklists, creditor SMS/email reminders, and profit/loss analytics",
      "Hardened authentication, automated encrypted backups, and Brevo transactional email on Supabase",
    ],
    tech: ["Next.js", "Supabase", "Gemini", "Brevo", "Supabase Auth", "Supabase Storage"],
    image: "/talaan.png",
    imageContain: true,
    githubLink: "https://github.com/ejay-detera/talaan",
    liveLink: "https://talaan-omega.vercel.app",
  },
  {
    id: "i-ligpit",
    index: "03",
    title: "I-Ligpit",
    category: "Personal Projects",
    filterCategory: "Personal",
    subtitle: "Offline Windows File Organizer with 3D Mascot",
    description:
      "Solo offline desktop app that sorts Downloads and Screenshots into subject folders using PDF text, Windows OCR, duplicate checks, and undo.",
    longDescription:
      "Solo Windows desktop app that automatically organizes messy Downloads and Screenshots folders for students and young professionals. Reads filenames, PDF text, and screenshot text to route matching files into subject folders while setting aside uncertain items and SHA-256 duplicates for review. Everything runs locally with no accounts or cloud uploads, moves can be undone, and a Three.js 3D mascot named Iggy lets you drag in files to sort.",
    highlights: [
      "On-device sorting via filenames, lopdf PDF text extraction, and Windows built-in OCR",
      "SHA-256 duplicate detection, review queue for uncertain files, and reversible moves with undo",
      "Interactive Three.js 3D mascot (Iggy) with drag-and-drop sorting on Tauri v2 and Rust",
    ],
    tech: ["Tauri v2", "Rust", "React 19", "TypeScript", "Vite", "Three.js"],
    image: "/i-ligpit.png",
    imageContain: true,
    githubLink: "https://github.com/ejay-detera/I-Ligpit",
  },
  {
    id: "floodguard",
    index: "04",
    title: "Floodguard",
    category: "Hackathon Systems",
    filterCategory: "Hackathon",
    subtitle: "Real-Time Flood Level Monitoring & Offline SOS",
    description:
      "Real-time flood level alerts and emergency signaling powered by live PAGASA API hydrometeorological telemetry.",
    longDescription:
      "Floodguard provides live flood alerts and emergency response capabilities during severe weather disturbances. It ingests PAGASA API streams to track water levels and broadcast immediate advisories. Stranded citizens can transmit offline SOS beacons when data connectivity is lost.",
    highlights: [
      "Real-time flood telemetry integration via PAGASA API data streams",
      "Offline SOS beaconing protocol for disaster areas with cut connectivity",
      "Event-driven alerts and live flood level dashboards on Next.js & Supabase",
    ],
    tech: ["Next.js", "Supabase", "PAGASA API", "TypeScript", "Tailwind CSS"],
    image: "/flood-guard.jpg",
    githubLink: "https://github.com/Zanti00/floodguard-2",
  },
  {
    id: "reliefchain",
    index: "05",
    title: "ReliefChain",
    category: "Hackathon Systems",
    filterCategory: "Hackathon",
    subtitle: "Decentralized Aid Giving & Choice Platform",
    description:
      "Recipients choose their relief package (food stamps or cash) powered by the Stellar network for fast, near-zero fee aid disbursement.",
    longDescription:
      "ReliefChain empowers humanitarian aid recipients by giving them direct autonomy over relief types. Operating on the Stellar blockchain, the system avoids remittance fees and friction, coordinated through a recipient React Native app and coordinator Next.js portal.",
    highlights: [
      "Stellar SDK integration enabling near-zero fees and instant cryptographic relief disbursements",
      "Recipient allocation module allowing choice between food stamps or direct cash relief",
      "Cross-platform system: React Native client + Next.js admin dashboard on Supabase",
    ],
    tech: ["Next.js", "React Native", "Supabase", "Stellar SDK", "TypeScript"],
    image: "/relief-chain.png",
    githubLink: "https://github.com/ejay-detera/relief-chain-web",
    githubMobileLink: "https://github.com/ejay-detera/relief-chain",
  },
  {
    id: "memolink",
    index: "06",
    title: "Memolink",
    category: "Hackathon Systems",
    filterCategory: "Hackathon",
    subtitle: "Personalized AI Caregiver & Companion for Seniors",
    description:
      "AI caregiver companion for the elderly leveraging Gemini API & NLP, featuring medication scheduling and nostalgic memory archiving.",
    longDescription:
      "Memolink is an AI companion designed to assist senior citizens and family caregivers. Powered by Gemini API and NLP, it provides an empathetic conversational companion, recurring medication alert automation, and interactive storytelling for family memories.",
    highlights: [
      "Conversational AI companion personalized for senior citizens using Gemini API and NLP",
      "Caregiver dashboard for automated recurring medication scheduling",
      "Interactive Memory Lane feature capturing nostalgic life moments via Supabase",
    ],
    tech: ["React Native", "Supabase", "Gemini API", "NLP", "TypeScript"],
    image: "/memo-link.png",
    githubLink: "https://github.com/ejay-detera/memolink",
  },
  {
    id: "loreforge",
    index: "07",
    title: "LoreForge",
    category: "School Works",
    filterCategory: "School",
    subtitle: "AI-Powered Narrative RPG & Campaign Engine",
    description:
      "Turn-based RPG orchestrating dynamic campaign narratives, combat encounters, and item discoveries via structured Gemini API output.",
    longDescription:
      "LoreForge was built independently for an Advanced Database & Emerging Technologies course. It utilizes Google's Gemini API to generate dynamic story branching, encounter calculations, and NPC dialogue across Fantasy, Sci-Fi, and Horror settings.",
    highlights: [
      "Dynamic prompt engineering with structured JSON schema outputs from Gemini API",
      "Relational MySQL schema tracking multi-branch narrative states and player inventory",
      "Reactive player UI built with React hooked to a Laravel REST API",
    ],
    tech: ["Laravel", "React", "MySQL", "Gemini API", "Tailwind CSS"],
    image: "/LoreForge.jpg",
    githubLink: "https://github.com/ejay-detera/loreforge",
  },
  {
    id: "aigo",
    index: "08",
    title: "AiGO",
    category: "School Works",
    filterCategory: "School",
    subtitle: "AI-Driven Itinerary & Travel Budgeting Platform",
    description:
      "Generative AI travel planner delivering itemized schedules, geo-tagged Unsplash visual assets, and multi-traveler budget calculation.",
    longDescription:
      "AiGO automates personalized itinerary generation. Users provide trip parameters to receive optimized travel schedules alongside Unsplash photography, supported by a community itinerary-sharing ledger.",
    highlights: [
      "Multi-agent prompt pipelining for parallel itinerary generation and budget calculations",
      "Unsplash API caching layer reducing outbound latency and quota exhaustion",
      "MSSQL database schema with stored procedures for community ratings",
    ],
    tech: ["Laravel", "React", "MSSQL", "Gemini API", "Unsplash API"],
    image: "/AiGO.jpg",
    githubLink: "https://github.com/MaChewwwww/AiGO",
  },
  {
    id: "marekwenta",
    index: "09",
    title: "MareKwenta POS",
    category: "School Works",
    filterCategory: "School",
    subtitle: "Point-of-Sale & Raw-Ingredient Inventory System",
    description:
      "Desktop point-of-sale for Mare Cafe coordinating checkout, transaction auditing, and automatic raw-ingredient inventory deduction.",
    longDescription:
      "A desktop POS engineered in C# WinForms for Mare Cafe. It manages order dispatching, physical receipt generation, raw-ingredient level stock deduction per recipe, and end-of-day revenue auditing.",
    highlights: [
      "Atomic SQLite transactions preventing inventory desynchronization during high bursts",
      "Modular Object-Oriented C# WinForms structure with strict separation of concerns",
      "Dynamic recipe-to-inventory deduction algorithm mapping menu items to grams of stock",
    ],
    tech: ["C#", "SQLite", "WinForms", ".NET Framework"],
    image: "/MareKwenta POS.jpg",
    githubLink: "https://github.com/ejay-detera/MareKwenta-POS",
  },
  {
    id: "cyperus",
    index: "10",
    title: "Cyperus",
    category: "Commissions",
    filterCategory: "Commissions",
    subtitle: "AI-Powered Adaptive E-Commerce Marketplace",
    description:
      "Commissioned capstone e-commerce platform that observes customer browsing patterns to provide hyper-personalized recommendations.",
    longDescription:
      "Cyperus was developed as a commissioned capstone application. The platform adapts storefront recommendations based on search history and category interaction. Served as lead full-stack developer on the catalog, cart, and order pipeline.",
    highlights: [
      "Server-side rendered Next.js catalog ensuring search indexing and fast load times",
      "PostgreSQL normalized database with indexes for product search and filtering",
      "Modular API routes handling checkout workflows and inventory reservation",
    ],
    tech: ["Next.js", "PostgreSQL", "Tailwind CSS", "TypeScript"],
    image: "/Cyperus.jpg",
    githubLink: "https://github.com/MaChewwwww/Cyperus",
  },
  {
    id: "trustmart",
    index: "11",
    title: "TrustMart",
    category: "Commissions",
    filterCategory: "Commissions",
    subtitle: "Security-First AI E-Commerce Platform",
    description:
      "E-commerce solution with role-based access control, merchant verification workflows, and fraud deterrence mechanisms.",
    longDescription:
      "TrustMart was commissioned to demonstrate secure commerce engineering. Built role-based access control separating platform admins, merchant storefronts, and shoppers, backed by relational data integrity and transaction rollbacks.",
    highlights: [
      "Role-Based Access Control (RBAC) separating admins, merchant stores, and customer accounts",
      "PostgreSQL relational models with foreign-key constraints and transaction rollbacks",
      "Responsive frontend delivering desktop-grade speed on mobile browsers",
    ],
    tech: ["Next.js", "PostgreSQL", "Node.js", "Tailwind CSS"],
    image: "/TrustMart.jpg",
    githubLink: "https://github.com/MaChewwwww/TrustMart",
  },
];

const FILTERS: WorkFilter[] = ["All", "Hackathon", "School", "Commissions", "Personal"];

const FILLER_LG_SPAN: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
};

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState<WorkFilter>("All");
  const [spotlightId, setSpotlightId] = useState<string>(PROJECTS[0].id);
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const { stop, start, scrollTo } = useSmoothScroll();

  const filteredProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.filterCategory === activeFilter);
  const fillerLg = (4 - (filteredProjects.length % 4)) % 4;
  const fillerSm = filteredProjects.length % 2;

  const spotlightIndex = Math.max(
    0,
    filteredProjects.findIndex((p) => p.id === spotlightId)
  );
  const spotlight = filteredProjects[spotlightIndex] ?? filteredProjects[0];

  const handleFilterChange = (tab: WorkFilter) => {
    setActiveFilter(tab);
    const nextList =
      tab === "All" ? PROJECTS : PROJECTS.filter((p) => p.filterCategory === tab);
    if (nextList[0]) setSpotlightId(nextList[0].id);
  };

  const stepSpotlight = (delta: -1 | 1) => {
    if (filteredProjects.length <= 1) return;
    const nextIdx = (spotlightIndex + delta + filteredProjects.length) % filteredProjects.length;
    setSpotlightId(filteredProjects[nextIdx].id);
  };

  useEffect(() => {
    if (drawerProject) stop();
    else start();
  }, [drawerProject, stop, start]);

  return (
    <>
      {/* ================================================================
          SECTION 02: MY WORK — FEATURED SPOTLIGHT + HAIRLINE CORE
         ================================================================ */}
      <section
        id="projects"
        className="relative min-h-dvh flex flex-col justify-center py-16 sm:py-20 lg:py-24 lg:pl-[76px] bg-transparent border-b border-dashed border-[var(--line-strong)]/60"
      >
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-8 lg:space-y-10">
          {/* Top Stage: Heading + Filter Tabs vs Free-Floating Hairline Core */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4 work-reveal">
              <div className="space-y-2.5">
                <span className="text-eyebrow text-[var(--accent)]">My Work</span>
                <h2 className="text-h2 text-[var(--text)] tracking-tight">
                  Built for real users and real load
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-[54ch] leading-relaxed">
                  Eleven shipped web, desktop, mobile, AI, and relational database builds across
                  national hackathons, academic engineering, personal builds, and client
                  commissions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 border-b border-dashed border-[var(--line-strong)]/60 pb-2">
                {FILTERS.map((tab) => {
                  const isActive = activeFilter === tab;
                  const count =
                    tab === "All"
                      ? PROJECTS.length
                      : PROJECTS.filter((p) => p.filterCategory === tab).length;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => handleFilterChange(tab)}
                      className={`relative pb-1.5 text-xs uppercase font-semibold tracking-[0.14em] transition-colors cursor-pointer ${
                        isActive
                          ? "text-[var(--text)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      <span>
                        {tab}{" "}
                        <span className="tabular-nums text-[var(--text-faint)]">({count})</span>
                      </span>
                      {isActive && (
                        <motion.div
                          layoutId="project-filter-underline"
                          className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent)]"
                          transition={spring}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 work-reveal">
              <WorkArchitectureFigure activeFilter={activeFilter} />
            </div>
          </div>

          {/* Featured System Spotlight */}
          {spotlight && (
            <div className="work-reveal relative border-t border-dashed border-[var(--line-strong)]/60 pt-8 lg:pt-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Left Vertical Label + Screenshot Plate */}
                <div className="lg:col-span-6 flex items-stretch gap-4">
                  <div className="hidden sm:flex flex-col items-center justify-center shrink-0">
                    <span className="vertical-rail-label text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-faint)]">
                      Featured · {spotlight.index}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={spotlight.id}
                        initial={{ opacity: 0.3, clipPath: "inset(0 12% 0 0)" }}
                        animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                        exit={{ opacity: 0.3, clipPath: "inset(0 0 0 12%)" }}
                        transition={{ duration: 0.34, ease: ease.out }}
                        onClick={() => setDrawerProject(spotlight)}
                        className="group relative aspect-[16/10] w-full overflow-hidden border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)] hover:-translate-y-1.5 hover:border-[var(--accent)] hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.72)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:hover:translate-y-0 cursor-pointer"
                      >
                        <CornerTicks />
                        <Image
                          src={spotlight.image}
                          alt={spotlight.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 520px"
                          className={`${
                            spotlight.imageContain ? "object-contain" : "object-cover object-top"
                          } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]`}
                        />
                      </motion.div>
                    </AnimatePresence>

                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="tabular-nums">
                        Spotlight{" "}
                        <span className="text-[var(--highlight)] font-semibold">
                          {String(spotlightIndex + 1).padStart(2, "0")}
                        </span>{" "}
                        / {String(filteredProjects.length).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => stepSpotlight(-1)}
                          aria-label="Previous featured project"
                          className="w-8 h-8 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center transition-all duration-200 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepSpotlight(1)}
                          aria-label="Next featured project"
                          className="w-8 h-8 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center transition-all duration-200 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Structured Specs & CTAs */}
                <div className="lg:col-span-6 space-y-3.5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={spotlight.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: ease.out }}
                      className="space-y-3.5"
                    >
                      <div className="space-y-1.5">
                        <h3 className="text-h2 text-[var(--text)] tracking-tight uppercase">
                          {spotlight.title}
                        </h3>
                        <div className="w-12 h-[2px] bg-[var(--accent)]" />
                      </div>

                      <dl className="space-y-1.5 text-xs sm:text-sm">
                        <div className="flex items-start gap-2.5">
                          <Layers className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <dt className="text-[var(--text-muted)] shrink-0">Category:</dt>
                          <dd className="text-[var(--text)] font-medium">{spotlight.category}</dd>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <Cpu className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <dt className="text-[var(--text-muted)] shrink-0">Stack:</dt>
                          <dd className="text-[var(--text)] font-medium">
                            {spotlight.tech.join(", ")}
                          </dd>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <GitBranch className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <dt className="text-[var(--text-muted)] shrink-0">Core:</dt>
                          <dd className="text-[var(--text-body)] line-clamp-1">
                            {spotlight.highlights[0]}
                          </dd>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <FileText className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <dt className="text-[var(--text-muted)] shrink-0">Summary:</dt>
                          <dd className="text-[var(--text-body)] line-clamp-2 leading-relaxed">
                            {spotlight.description}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        {spotlight.githubLink && (
                          <a
                            href={spotlight.githubLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                          >
                            <KineticText>View Repository</KineticText>
                            <KineticArrow />
                          </a>
                        )}

                        {spotlight.liveLink && (
                          <a
                            href={spotlight.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 px-4 py-2.5 border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] text-[var(--text)] hover:text-[var(--accent)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                          >
                            <KineticText>Live Site</KineticText>
                            <KineticArrow />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => setDrawerProject(spotlight)}
                          className="group inline-flex items-center gap-2 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] border-b border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                        >
                          <KineticText>Detailed Information</KineticText>
                          <KineticArrow glyph="→" />
                        </button>

                        <button
                          type="button"
                          onClick={() => scrollTo("#systems-index")}
                          className="group inline-flex items-center gap-1.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] hover:text-[var(--highlight)] transition-colors cursor-pointer"
                        >
                          <KineticText>{`All ${String(PROJECTS.length).padStart(2, "0")} Systems`}</KineticText>
                          <KineticArrow glyph="↓" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          SECTION 03: DEDICATED SYSTEMS INDEX — ALL 11 BUILDS
         ================================================================ */}
      <section
        id="systems-index"
        className="relative overflow-x-clip min-h-dvh flex flex-col justify-center py-16 sm:py-20 lg:py-24 lg:pl-[76px] bg-[oklch(0.225_0.006_60_/_0.92)] border-b border-dashed border-[var(--line-strong)]/60"
      >
        <FilmGrainOverlay />
        <div className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 space-y-8">
          {/* Compact Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-dashed border-[var(--line-strong)]/60 pb-5">
            <div className="space-y-1.5">
              <span className="text-eyebrow text-[var(--accent)]">Shipped Index</span>
              <h2 className="text-h2 text-[var(--text)] tracking-tight">
                All {String(filteredProjects.length).padStart(2, "0")} software systems
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {FILTERS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={`idx-${tab}`}
                    type="button"
                    onClick={() => handleFilterChange(tab)}
                    className={`pb-1 text-xs uppercase font-semibold tracking-[0.14em] border-b-2 transition-colors cursor-pointer ${
                      isActive
                        ? "text-[var(--text)] border-[var(--accent)]"
                        : "text-[var(--text-muted)] border-transparent hover:text-[var(--text)]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-column Compact Dashed Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-dashed border-[var(--line)] gap-[1px] bg-[var(--line)]/45">
            {filteredProjects.map((project) => {
              const isSpotlight = spotlight?.id === project.id;
              return (
                <article
                  key={project.id}
                  onClick={() => setDrawerProject(project)}
                  className={`index-card-reveal group relative hover:z-20 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 cursor-pointer hover:-translate-y-2 hover:shadow-[0_22px_42px_-12px_rgba(0,0,0,0.78),0_0_0_1px_var(--accent)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:hover:translate-y-0 ${
                    isSpotlight
                      ? "bg-[var(--bg)]/90"
                      : "bg-[var(--bg-raised)]/85 hover:bg-[var(--bg)]/92"
                  }`}
                >
                  <CornerTicks />

                  {/* Animated top accent trace bar */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                  />

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[var(--accent)] truncate">
                        {project.filterCategory}
                      </span>
                      <span className="font-bold tabular-nums text-[var(--highlight)] transition-transform duration-300 group-hover:-translate-y-0.5">
                        {project.index}
                      </span>
                    </div>

                    <div className="relative aspect-[16/9] w-full overflow-hidden border border-dashed border-[var(--line-strong)] group-hover:border-[var(--accent)]/60 bg-[var(--bg-sunken)] transition-colors duration-300">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="(max-width: 1024px) 50vw, 280px"
                        className={`${
                          project.imageContain ? "object-contain" : "object-cover object-top"
                        } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]`}
                      />
                    </div>

                    <div className="space-y-0.5">
                      <h3 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all duration-300 ease-out truncate">
                        {project.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] group-hover:text-[var(--text-body)] transition-colors line-clamp-1">
                        {project.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-dashed border-[var(--line)] flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[var(--text-faint)] truncate">
                      {project.tech.slice(0, 3).join(" · ")}
                    </span>
                    <span className="shrink-0 font-semibold uppercase tracking-[0.12em] text-[var(--accent)] inline-flex items-center gap-1">
                      <KineticText>View</KineticText>
                      <KineticArrow glyph="→" />
                    </span>
                  </div>
                </article>
              );
            })}
            {fillerLg > 0 && (
              <a
                href="https://github.com/ejay-detera"
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative p-4 sm:p-5 ${
                  fillerSm > 0 ? "hidden sm:flex" : "hidden lg:flex"
                } ${FILLER_LG_SPAN[fillerLg]} flex-col justify-between gap-3 bg-[var(--bg-sunken)]/80 hover:bg-[var(--bg)]/92 transition-colors`}
              >
                <CornerTicks />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-faint)]">
                  Archive
                </span>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    More on GitHub
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Experiments, coursework, and works in progress.
                  </p>
                </div>
                <span className="pt-2 border-t border-dashed border-[var(--line)] inline-flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                  <KineticText>Browse repos</KineticText>
                  <KineticArrow />
                </span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Edge-Docked Slide-Over Details Drawer */}
      <ProjectDrawer
        project={drawerProject}
        projects={filteredProjects}
        onClose={() => setDrawerProject(null)}
        onSelectProject={(p) => setDrawerProject(p)}
      />
    </>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "motion/react";
import { Mail, Copy, Check, FileText } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { KineticText, KineticArrow, CornerTicks } from "./KineticPrimitives";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useResumeViewer } from "./ResumeDrawer";
import FilmGrainOverlay from "./FilmGrainOverlay";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  projectType: z.enum([
    "Web app",
    "Mobile app",
    "Database/backend",
    "Internship/role",
    "Other",
  ]),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  message: z.string().min(30, "Project details must be at least 30 characters"),
  honeypot: z.string().max(0, "Bot detected"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { scrollTo } = useSmoothScroll();
  const { openResume } = useResumeViewer();
  const emailAddress = "edetera41@gmail.com";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      projectType: "Web app",
      budget: "",
      timeline: "",
      message: "",
      honeypot: "",
    },
  });

  const copyEmail = () => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onSubmit = async (data: ContactFormData) => {
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "Failed to submit inquiry");
      }

      setIsSuccess(true);
      reset();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setServerError(message);
    }
  };

  return (
    <footer
      id="contact"
      className="relative z-10 overflow-x-clip min-h-dvh flex flex-col justify-between lg:pl-[76px] bg-[oklch(0.225_0.006_60_/_0.92)]"
    >
      <FilmGrainOverlay />
      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10 pt-16 sm:pt-20 pb-8 flex-1 flex flex-col justify-between gap-10">
        {/* Eyebrow */}
        <div>
          <span className="text-eyebrow text-[var(--accent)]">Contact</span>
        </div>

        {/* 2-Column Split: Direct Contact vs Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
          {/* Left: Direct Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="text-h2 text-[var(--text)] tracking-tight">
                Let&apos;s build something dependable.
              </h2>
              <div className="w-12 h-[3px] bg-[var(--accent)]" />
              <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed pt-1">
                Available for full-stack engineering roles, internships, and technical contracts.
                Tell me about your team or system goals.
              </p>
            </div>

            {/* Direct Email Box with One-Click Copy */}
            <div className="space-y-2 border-t border-dashed border-[var(--line)] pt-5">
              <span className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]">
                Direct Email
              </span>
              <div className="flex items-center justify-between gap-3 p-3 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)]">
                <span className="text-xs sm:text-sm text-[var(--text)] select-all truncate">
                  {emailAddress}
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold tracking-[0.12em] uppercase bg-[var(--bg-raised)] hover:border-[var(--accent)] text-[var(--text)] border border-dashed border-[var(--line-strong)] transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--highlight)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Profiles */}
            <div className="space-y-2.5 border-t border-dashed border-[var(--line)] pt-5">
              <span className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]">
                Profiles
              </span>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <a
                  href="https://github.com/ejay-detera"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                  <KineticText>GitHub</KineticText>
                  <KineticArrow />
                </a>
                <a
                  href="https://www.linkedin.com/in/e-jay-detera-56221532b/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <LinkedinIcon className="w-4 h-4" />
                  <KineticText>LinkedIn</KineticText>
                  <KineticArrow />
                </a>
                <a
                  href={`mailto:${emailAddress}`}
                  className="group inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <KineticText>Mail Client</KineticText>
                  <KineticArrow />
                </a>
                <button
                  type="button"
                  onClick={openResume}
                  className="group inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-[0.12em] text-[var(--accent)] hover:text-[var(--highlight)] transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <KineticText>Resume</KineticText>
                  <KineticArrow />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Dashed Inquiry Form */}
          <div className="group relative lg:col-span-7 bg-[var(--bg)] border border-dashed border-[var(--line-strong)] p-5 sm:p-6">
            <CornerTicks />

            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-3 py-8 text-center"
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--on-accent)] mx-auto flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="text-h3 text-[var(--text)] tracking-tight">
                    Inquiry received
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-body)] max-w-[42ch] mx-auto">
                    Thank you for reaching out. I&apos;ll review the details and get back to you
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="inline-block mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <input
                    type="text"
                    {...register("honeypot")}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  {serverError && (
                    <div className="p-2.5 bg-[var(--danger)]/15 border border-dashed border-[var(--danger)] text-xs text-[var(--text)]">
                      {serverError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="form-name"
                        className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                      >
                        Name *
                      </label>
                      <input
                        id="form-name"
                        type="text"
                        {...register("name")}
                        placeholder="Jane Doe"
                        className="w-full h-11 px-3.5 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      {errors.name && (
                        <p className="text-[11px] text-[var(--danger)]">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="form-email"
                        className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                      >
                        Email *
                      </label>
                      <input
                        id="form-email"
                        type="email"
                        {...register("email")}
                        placeholder="jane@company.com"
                        className="w-full h-11 px-3.5 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      {errors.email && (
                        <p className="text-[11px] text-[var(--danger)]">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="form-projectType"
                      className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                    >
                      Project Type *
                    </label>
                    <select
                      id="form-projectType"
                      {...register("projectType")}
                      className="w-full h-11 px-3 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                    >
                      <option value="Web app">Web application</option>
                      <option value="Mobile app">Mobile application</option>
                      <option value="Database/backend">Database / Backend architecture</option>
                      <option value="Internship/role">Internship / Junior role opportunity</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="form-budget"
                        className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                      >
                        Budget Range (optional)
                      </label>
                      <input
                        id="form-budget"
                        type="text"
                        {...register("budget")}
                        placeholder="e.g. $1,000 – $3,000"
                        className="w-full h-11 px-3.5 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="form-timeline"
                        className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                      >
                        Timeline (optional)
                      </label>
                      <input
                        id="form-timeline"
                        type="text"
                        {...register("timeline")}
                        placeholder="e.g. 1–2 months"
                        className="w-full h-11 px-3.5 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="form-message"
                      className="block text-[11px] uppercase font-semibold tracking-[0.14em] text-[var(--text-muted)]"
                    >
                      Project Details * (min 30 characters)
                    </label>
                    <textarea
                      id="form-message"
                      rows={2}
                      {...register("message")}
                      placeholder="Tell me about the problem, stack expectations, and timeline..."
                      className="w-full p-3 bg-[var(--bg-sunken)] border border-dashed border-[var(--line)] text-xs sm:text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)] resize-none"
                    />
                    {errors.message && (
                      <p className="text-[11px] text-[var(--danger)]">{errors.message.message}</p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group w-full h-12 bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:bg-[var(--accent-press)] text-[var(--on-accent)] text-xs font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Sending…</span>
                      ) : (
                        <>
                          <KineticText>Send Inquiry</KineticText>
                          <KineticArrow glyph="→" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="pt-4 border-t border-dashed border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => scrollTo("#projects")}
              className="hover:text-[var(--accent)] underline underline-offset-4 cursor-pointer"
            >
              My Work
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#about")}
              className="hover:text-[var(--accent)] underline underline-offset-4 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#experience")}
              className="hover:text-[var(--accent)] underline underline-offset-4 cursor-pointer"
            >
              Leadership Experience
            </button>
          </div>

          <div className="flex items-center sm:justify-center gap-2.5 text-[var(--text-faint)]">
            <Image
              src="/EJ-LOGO.png"
              alt="E-jay Detera Logo"
              width={14}
              height={14}
              className="w-3.5 h-auto object-contain"
            />
            <span>© {new Date().getFullYear()} E-JAY P. DETERA</span>
          </div>

          <div className="flex items-center sm:justify-end">
            <button
              type="button"
              onClick={() => scrollTo("#home")}
              className="group inline-flex items-center gap-1.5 font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <KineticText>Back to top</KineticText>
              <span>↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

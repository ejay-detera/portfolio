"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Hub, Relay, Exploded, Rebuild } from "@lucasmarkes/hairline/react";
import { CornerTicks } from "./KineticPrimitives";
import { ease } from "../lib/motion";

export type WorkFilter = "All" | "Hackathon" | "School" | "Commissions";

const FIGURE_META: Record<
  WorkFilter,
  {
    code: string;
    title: string;
    caption: string;
  }
> = {
  All: {
    code: "TOPOLOGY // HUB",
    title: "8 Shipped Systems Mesh",
    caption: "Pointer-reactive core linking full-stack, mobile, and database builds.",
  },
  Hackathon: {
    code: "TOPOLOGY // RELAY",
    title: "Multi-Hop Event Relay",
    caption: "Disaster telemetry, blockchain disbursement, and real-time caregiver routing.",
  },
  School: {
    code: "TOPOLOGY // STACK",
    title: "Four-Layer App Engine",
    caption: "Schema, REST controller, prompt pipeline, and desktop POS architecture.",
  },
  Commissions: {
    code: "TOPOLOGY // DEPENDENCY",
    title: "Production Commerce Graph",
    caption: "Role-based access control, indexed catalog queries, and checkout safety.",
  },
};

export default function WorkArchitectureFigure({
  activeFilter,
}: {
  activeFilter: WorkFilter;
}) {
  const [readout, setReadout] = useState<string>("READY");
  const meta = FIGURE_META[activeFilter];

  return (
    <div className="group relative border border-dashed border-[var(--line)] bg-[var(--bg-raised)] p-4 sm:p-5 hairline-surface-raised">
      <CornerTicks />

      <div className="flex items-center justify-between gap-4 pb-3 border-b border-dashed border-[var(--line)]">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            {meta.code}
          </span>
          <div className="text-xs sm:text-sm font-semibold text-[var(--text)] mt-0.5">
            {meta.title}
          </div>
        </div>
        <span className="px-2 py-0.5 border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)] text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums text-[var(--highlight)]">
          NODE: {readout}
        </span>
      </div>

      <div className="relative w-full max-w-[340px] mx-auto py-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.24, ease: ease.out }}
          >
            {activeFilter === "All" && (
              <Hub
                play
                intensity={0.68}
                theme="dark"
                label="Interactive isometric system hub connecting eight shipped projects"
                onRead={(t) => setReadout(t.toUpperCase())}
              />
            )}
            {activeFilter === "Hackathon" && (
              <Relay
                play
                intensity={0.68}
                theme="dark"
                label="Interactive multi-hop relay diagram for hackathon architectures"
                onRead={(t) => setReadout(t.toUpperCase())}
              />
            )}
            {activeFilter === "School" && (
              <Exploded
                play
                intensity={0.68}
                theme="dark"
                label="Interactive exploded four-layer application stack"
                onRead={(t) => setReadout(t.toUpperCase())}
              />
            )}
            {activeFilter === "Commissions" && (
              <Rebuild
                play
                intensity={0.68}
                theme="dark"
                label="Interactive package dependency graph for client commissions"
                onRead={(t) => setReadout(t.toUpperCase())}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-dashed border-[var(--line)] leading-relaxed">
        {meta.caption}
      </p>
    </div>
  );
}

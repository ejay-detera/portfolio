"use client";

import { AnimatePresence, motion } from "motion/react";
import { Hub, Relay, Exploded, Rebuild } from "@lucasmarkes/hairline/react";
import { ease } from "../lib/motion";

export type WorkFilter = "All" | "Hackathon" | "School" | "Commissions";

export default function WorkArchitectureFigure({
  activeFilter,
}: {
  activeFilter: WorkFilter;
}) {
  return (
    <div className="w-full max-w-[360px] lg:max-w-[min(100%,34vh)] mx-auto hairline-surface-raised">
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
            />
          )}
          {activeFilter === "Hackathon" && (
            <Relay
              play
              intensity={0.68}
              theme="dark"
              label="Interactive multi-hop relay diagram for hackathon systems"
            />
          )}
          {activeFilter === "School" && (
            <Exploded
              play
              intensity={0.68}
              theme="dark"
              label="Interactive exploded four-layer application stack"
            />
          )}
          {activeFilter === "Commissions" && (
            <Rebuild
              play
              intensity={0.68}
              theme="dark"
              label="Interactive package dependency graph for client commissions"
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

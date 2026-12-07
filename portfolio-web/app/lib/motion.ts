export const ease = {
  out: [0.22, 1, 0.36, 1], // expo-out: default for reveals
  inOut: [0.65, 0, 0.35, 1], // smooth symmetric transitions
  snappy: [0.16, 1, 0.3, 1], // crisp luxury snap
  linear: [0, 0, 1, 1], // continuous scrub only
} as const;

export const dur = {
  micro: 0.18,
  ui: 0.32,
  drawer: 0.46,
  reveal: 0.85,
  hero: 1.15,
} as const;

export const spring = {
  type: "spring",
  stiffness: 260,
  damping: 32,
  mass: 0.9,
} as const;

export const stagger = {
  tight: 0.04,
  normal: 0.06,
  section: 0.08,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

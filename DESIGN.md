# DESIGN.md — E-jay P. Detera Portfolio

> Source of truth for `portfolio-web/`.
> Architecture: Dashed brutalist-editorial grid inspired by `ex8.tech`, paired with an ultra-slim `68px` velocity-coupled inertial left rail, clickable 3D Retro CRT TV (`old_tv.glb`), and `@lucasmarkes/hairline` interactive isometric figures — strictly preserving the original warm gray-black, orange, and dandelion OKLCH palette and `Hanken Grotesk` typography.

---

## 1. Visual Tokens (Preserved Palette & Typography)

### Color Tokens (`globals.css`)
- `--bg`: `oklch(0.19 0.005 60)` (`~#171615`) — base dark ground
- `--bg-raised`: `oklch(0.225 0.006 60)` (`~#1e1d1b`) — alternating section surface
- `--bg-sunken`: `oklch(0.16 0.005 60)` (`~#121110`) — inputs, inspector plates, frames
- `--line`: `oklch(0.31 0.007 60)` / `--line-strong`: `oklch(0.41 0.008 60)` — `1px dashed` blueprint mullions
- `--text`: `oklch(0.97 0.006 85)` / `--text-body`: `oklch(0.85 0.008 80)` / `--text-muted`: `oklch(0.68 0.01 75)` / `--text-faint`: `oklch(0.55 0.01 70)`
- `--accent`: `oklch(0.70 0.19 48)` (`~#f97316` orange) — primary CTAs, eyebrows, active indicators, hover accents
- `--highlight`: `oklch(0.87 0.16 92)` (`~#fbd33b` dandelion) — stat numerals, index highlights, current-role dot, text selection
- `--scrim`: `oklch(0.13 0.005 60 / 0.86)` / `--scrim-strong`: `oklch(0.13 0.005 60 / 0.94)` — flat overlay scrims (zero `backdrop-filter` blur)

### Typography (`Hanken Grotesk`)
- Single sans family (`--font-hanken`, weights `400 / 500 / 600 / 700`), `tabular-nums` on all metrics, dates, and indices.
- Ramp:
  - `.text-display`: `clamp(2.75rem, 6.4vw, 5.25rem)`
  - `.text-h2`: `clamp(1.9rem, 3.8vw, 3.15rem)`
  - `.text-h3`: `clamp(1.2rem, 1.9vw, 1.65rem)`
  - `.text-stat`: `clamp(2.75rem, 5.4vw, 4.75rem)`
  - `.text-body-custom`: `1rem` (`max-width: 62ch`)
  - `.text-small-custom`: `0.875rem`
  - `.text-eyebrow`: `0.7rem` (`0.14em` tracking, uppercase)
  - Micro UI telemetry & rail labels: `10px`, `11px`, `8px` uppercase tracking tokens.

---

## 2. Structural Layout & Components

1. **Option 1 Left Architectural Rail (`Navbar.tsx`):**
   - `68px` fixed left rail on `lg+` (`lg:pl-[68px]` page offset) with `IntersectionObserver` section tracking, vertical `--accent` progress hairline, and Lenis velocity-coupled spring lag/overshoot settle (`±14px` max, `ζ ≈ 0.62`), plus a slide-out kinetic directory drawer. Collapses to a compact sticky top bar below `1024px`.
2. **Hero (`Hero.tsx` + `HeroRetroTV.tsx`):**
   - Stacked uppercase `DEVELOPING / RESILIENT / SYSTEMS` display headline + magnetic kinetic CTA on the left; interactive clickable `/old_tv.glb` 3D Retro CRT TV on the right (`TV.011_glassBack_0` behind glossy `TV.003_Glass_0`), powering on to **`SOFTWARE ENGINEER`** and cycling channels. Single WebGL context site-wide, DPR capped at `1.5`, auto-paused offscreen.
3. **My Work (`Projects.tsx` + `WorkArchitectureFigure.tsx` + `ProjectDrawer.tsx`):**
   - Top split paired with `@lucasmarkes/hairline` (`Hub`, `Relay`, `Exploded`, `Rebuild` mapped to `.hairline-surface-raised`), `ex8.tech`-style Featured System Spotlight, Open 2-Column Dashed Index (all 8 systems), and edge-docked **Slide-Over Architectural Dossier Drawer** (`← / →` stepping, `ESC` close).
4. **About Me (`About.tsx`):**
   - Features `/ejay-hoodie-cropped.png` inside a dashed wireframe frame with dual-layer GSAP `quickTo` pointer depth parallax, paired with narrative and the **4-Column Dashed Metrics Proof Band** (`8+ / 7 / 5 / 3+`).
5. **Skills (`Skills.tsx`):**
   - Header paired with Hairline `<Stack play />` + 3×2 dashed capability matrix with corner ticks and animated `--accent` top edge traces.
6. **Experience & Education (`Experience.tsx`):**
   - Header paired with Hairline `<Branches play />` + all 5 LinkedIn roles (GDG Co-Lead, Commonwealth IT Frontend Lead, GDG Cadet, Siklaw Esports Associate Director, Freelance Developer) + PUP QC BSIT.
7. **Credentials (`Certificates.tsx`):**
   - **Split-Pane Live Credential Inspector** on desktop (`lg+`) with inline mobile accordion and optional fullscreen zoom sheet (`← / →` stepping).
8. **Contact & Colophon (`Footer.tsx`):**
   - React Hook Form + Zod inquiry form (`/api/contact`) + `ex8.tech` 3-zone colophon bar.

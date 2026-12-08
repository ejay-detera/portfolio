"use client";

import { useEffect, useRef } from "react";

const TILE_SIZE = 160;
const FRAME_INTERVAL_MS = 1000 / 24;

/**
 * Lightweight tiled 2D procedural pixel film-grain overlay for raised alternate sections.
 * Matches the monochrome fine grain density of <Grainient /> without creating extra WebGL contexts.
 */
export default function FilmGrainOverlay({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const tile = document.createElement("canvas");
    tile.width = TILE_SIZE;
    tile.height = TILE_SIZE;
    const tctx = tile.getContext("2d");
    if (!tctx) return undefined;

    const img = tctx.createImageData(TILE_SIZE, TILE_SIZE);
    const buf = img.data;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let seed = 1337;
    const fillGrainTile = () => {
      for (let i = 0; i < buf.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) | 0;
        const n = (seed >>> 24) & 0xff;
        buf[i] = n;
        buf[i + 1] = n;
        buf[i + 2] = n;
        buf[i + 3] = 28;
      }
      tctx.putImageData(img, 0, 0);
    };

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const pattern = ctx.createPattern(tile, "repeat");
      if (!pattern) return;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = Math.max(1, Math.round(parent.clientWidth / 1.2));
      canvas.height = Math.max(1, Math.round(parent.clientHeight / 1.2));
      drawFrame();
    };

    fillGrainTile();
    resize();

    let raf = 0;
    let visible = false;
    let lastTick = 0;

    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || reduced) return;
      if (now - lastTick >= FRAME_INTERVAL_MS) {
        lastTick = now;
        fillGrainTile();
        drawFrame();
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !reduced && !raf) {
          lastTick = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.38] mix-blend-soft-light ${className}`}
    />
  );
}

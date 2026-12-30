// Canvas drawings used as textures in the 3D desk: TV screen, paper, ID card and phone screen.
import * as THREE from "three";
import { PROJECTS } from "../components/Projects";
import { MILESTONES } from "../components/Experience";
import { SKILL_GROUPS } from "../components/Skills";
import type { Certificate } from "../components/Certificates";
import { GITHUB_PATH } from "./phone";

export const TV_W = 1280;
export const TV_H = 960;

export function canvasTexture(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx, texture };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else line = next;
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}

const mono = (size: number) => `700 ${size}px "Courier New", monospace`;
const sans = (size: number, weight = 600) => `${weight} ${size}px "Hanken Grotesk", sans-serif`;

// Reused across TV redraws so channel switches do not allocate a fresh canvas.
let retroCanvas: HTMLCanvasElement | null = null;

// Pixelate, warm up and scanline a screenshot so it looks like it is playing on an old TV.
function drawRetro(ctx: CanvasRenderingContext2D, shot: HTMLImageElement, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "#0c0b0a";
  ctx.fillRect(x, y, w, h);
  if (!shot.complete || !shot.naturalWidth) return;
  const s = Math.min(w / shot.naturalWidth, h / shot.naturalHeight);
  const dw = Math.round(shot.naturalWidth * s);
  const dh = Math.round(shot.naturalHeight * s);
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  if (!retroCanvas) retroCanvas = document.createElement("canvas");
  retroCanvas.width = Math.max(1, Math.round(dw / 2.5));
  retroCanvas.height = Math.max(1, Math.round(dh / 2.5));
  retroCanvas.getContext("2d")!.drawImage(shot, 0, 0, retroCanvas.width, retroCanvas.height);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(retroCanvas, dx, dy, dw, dh);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillRect(dx, dy, dw, dh);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  for (let line = dy; line < dy + dh; line += 6) ctx.fillRect(dx, line, dw, 2);
  ctx.restore();
}

export function drawIdle(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#1d1914";
  ctx.fillRect(0, 0, TV_W, TV_H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = sans(192, 700);
  ctx.fillStyle = "#f5f2eb";
  ctx.fillText("MY", TV_W / 2, 370);
  ctx.fillStyle = "#fbd33b";
  ctx.fillText("PROJECTS", TV_W / 2, 580);
}

// Click areas for this layout are in DeskScene's TV hit test.
export function drawProject(ctx: CanvasRenderingContext2D, index: number, shot: HTMLImageElement) {
  const p = PROJECTS[index];
  ctx.fillStyle = "#171411";
  ctx.fillRect(0, 0, TV_W, TV_H);
  ctx.textBaseline = "middle";
  const tabW = 1184 / PROJECTS.length;
  ctx.textAlign = "center";
  ctx.font = mono(PROJECTS.length > 9 ? 24 : 30);
  PROJECTS.forEach((_, i) => {
    ctx.fillStyle = i === index ? "#f97316" : "#2c2621";
    ctx.fillRect(48 + i * tabW + 4, 40, tabW - 8, 64);
    ctx.fillStyle = i === index ? "#171411" : "#f5f2eb";
    ctx.fillText(`CH ${i + 1}`, 48 + i * tabW + tabW / 2, 74, tabW - 14);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#fbd33b";
  ctx.font = mono(60);
  ctx.fillText(`▶ ${p.title.toUpperCase()}`, 48, 166, 1184);
  drawRetro(ctx, shot, 48, 220, 1184, 580);
  ctx.textAlign = "center";
  ctx.font = mono(36);
  if (p.githubLink) {
    (["◀ PREV", "    VIEW CODE", "NEXT ▶"] as const).forEach((label, i) => {
      ctx.fillStyle = i === 1 ? "#f97316" : "#2c2621";
      ctx.fillRect(48 + i * 400, 828, 384, 86);
      ctx.fillStyle = i === 1 ? "#171411" : "#f5f2eb";
      ctx.fillText(label, 48 + i * 400 + 192, 873);
    });
    ctx.save();
    ctx.translate(500, 848);
    ctx.scale(2, 2);
    ctx.fillStyle = "#171411";
    ctx.fill(new Path2D(GITHUB_PATH));
    ctx.restore();
  } else {
    (["◀ PREV", "NEXT ▶"] as const).forEach((label, i) => {
      ctx.fillStyle = "#2c2621";
      ctx.fillRect(48 + i * 608, 828, 576, 86);
      ctx.fillStyle = "#f5f2eb";
      ctx.fillText(label, 48 + i * 608 + 288, 873);
    });
  }
}

// Off-white (or coloured) paper: grain, ruled lines and a torn bottom edge.
function drawPaper(ctx: CanvasRenderingContext2D, color: string, margin = true) {
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h - 14);
  for (let x = w; x >= 0; x -= 16) ctx.lineTo(x, h - 6 - ((x * 7919) % 13));
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  // Fixed pseudo-random grain so redraws do not shimmer.
  for (let i = 0; i < (w * h) / 90; i++) {
    ctx.fillStyle = i % 2 ? "rgba(90,60,30,0.10)" : "rgba(255,255,255,0.18)";
    ctx.fillRect((i * 7919.13) % w, (i * 104729.71) % h, 2, 2);
  }
  ctx.fillStyle = "rgba(70,100,150,0.20)";
  for (let y = 130; y < h - 30; y += 48) ctx.fillRect(0, y, w, 2);
  if (margin) {
    ctx.fillStyle = "rgba(190,60,60,0.35)";
    ctx.fillRect(64, 0, 2, h);
  }
  const shade = ctx.createLinearGradient(0, 0, w, h);
  shade.addColorStop(0, "rgba(255,255,255,0.12)");
  shade.addColorStop(0.6, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(80,50,20,0.20)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

export function drawNote(ctx: CanvasRenderingContext2D, index: number, hand: string) {
  const p = PROJECTS[index];
  drawPaper(ctx, "#f4dc7c", false);
  ctx.fillStyle = "#2a2014";
  ctx.font = `700 76px ${hand}`;
  ctx.fillText(p.title, 40, 118, 560);
  ctx.font = `700 46px ${hand}`;
  const y = wrap(ctx, p.description, 40, 176, 560, 48);
  ctx.fillStyle = "#9a3f0a";
  ctx.font = `700 38px ${hand}`;
  wrap(ctx, `made with ${p.tech.join(", ")}`, 40, y + 28, 560, 42);
}

export function drawSheet(ctx: CanvasRenderingContext2D, index: number, hand: string) {
  const m = MILESTONES[index];
  drawPaper(ctx, "#f1ead9");
  ctx.fillStyle = "#9a3f0a";
  ctx.font = `700 40px ${hand}`;
  ctx.fillText(`leadership experience ${index + 1} of ${MILESTONES.length}`, 84, 70, 510);
  ctx.fillStyle = "#231a12";
  ctx.font = `700 62px ${hand}`;
  let y = wrap(ctx, m.role, 84, 150, 510, 58);
  ctx.font = `700 40px ${hand}`;
  y = wrap(ctx, m.organization, 84, y + 4, 510, 42);
  ctx.fillStyle = "#6b5a48";
  y = wrap(ctx, m.period, 84, y + 4, 510, 42);
  ctx.fillStyle = "#231a12";
  ctx.font = `700 36px ${hand}`;
  for (const line of m.description) {
    if (y > 700) break;
    y = wrap(ctx, `– ${line}`, 84, y + 14, 510, 36);
  }
}

export const BIO =
  "I'm a software engineer and BSIT student at PUP Quezon City. I build web apps, mobile systems and databases that hold up in production.";

export function drawNotepad(ctx: CanvasRenderingContext2D, photo: HTMLImageElement, hand: string) {
  drawPaper(ctx, "#f1ead9");
  ctx.fillStyle = "#231a12";
  ctx.font = `700 40px ${hand}`;
  ctx.fillText("personal file", 96, 70);
  ctx.font = `700 100px ${hand}`;
  ctx.fillText("hi, I'm E-jay", 96, 165);
  ctx.font = `700 48px ${hand}`;
  wrap(ctx, BIO, 96, 262, 560, 48);
  // Polaroid
  ctx.save();
  ctx.translate(860, 230);
  ctx.rotate(0.07);
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(-150, -170, 300, 370);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#c9bba6";
  ctx.fillRect(-132, -152, 264, 280);
  if (photo.complete && photo.naturalWidth) {
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth - side) / 2, 0, side, side, -132, -152, 264, 280);
  }
  ctx.fillStyle = "#231a12";
  ctx.font = `700 40px ${hand}`;
  ctx.textAlign = "center";
  ctx.fillText("@ejay-detera", 0, 174);
  ctx.restore();
  // Links: keep in step with the notepad hit test.
  ctx.font = `700 56px ${hand}`;
  ["résumé →", "contact me →"].forEach((label, i) => {
    const x = 96 + i * 330;
    ctx.fillStyle = "rgba(249,115,22,0.35)";
    ctx.fillRect(x - 10, 612, 290, 44);
    ctx.fillStyle = "#231a12";
    ctx.fillText(label, x, 650);
  });
}

export function drawIdCard(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  ctx.fillStyle = "#171615";
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = "#f97316";
  ctx.fillRect(0, 0, 640, 84);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#171615";
  ctx.font = sans(40, 700);
  ctx.fillText("DEVELOPER ID", 32, 44);
  ctx.fillStyle = "#2c2621";
  ctx.fillRect(32, 112, 200, 252);
  if (photo.complete && photo.naturalWidth) {
    const h = Math.min(photo.naturalHeight, photo.naturalWidth * 1.26);
    ctx.drawImage(photo, (photo.naturalWidth - h / 1.26) / 2, 0, h / 1.26, h, 32, 112, 200, 252);
  }
  ctx.fillStyle = "#f5f2eb";
  ctx.font = sans(44, 700);
  ctx.fillText("E-jay P. Detera", 260, 150, 350);
  ctx.fillStyle = "#fbd33b";
  ctx.font = sans(28);
  ctx.fillText("Software Engineer", 260, 204);
  ctx.fillStyle = "#b5aea3";
  ctx.fillText("PUP Quezon City · BSIT", 260, 246, 350);
  ctx.fillStyle = "#f5f2eb";
  for (let x = 260, i = 0; x < 600; i++) {
    const bar = 3 + ((i * 37) % 4) * 2;
    ctx.fillRect(x, 300, bar, 62);
    x += bar + 5;
  }
}

export function drawSkills(ctx: CanvasRenderingContext2D, hand: string) {
  drawPaper(ctx, "#f1ead9");
  ctx.fillStyle = "#231a12";
  ctx.font = `700 96px ${hand}`;
  ctx.fillText("tools", 96, 110);
  let y = 180;
  for (const group of SKILL_GROUPS) {
    ctx.fillStyle = "#9a3f0a";
    ctx.font = `700 42px ${hand}`;
    ctx.fillText(group.title.toLowerCase(), 96, y);
    ctx.fillStyle = "#231a12";
    ctx.font = `700 40px ${hand}`;
    y = wrap(ctx, group.skills.join(", "), 96, y + 46, 750, 40) + 24;
  }
}

// A certificate on its cream mat, with the title written underneath.
export function drawCertificate(ctx: CanvasRenderingContext2D, cert: Certificate, photo: HTMLImageElement, hand: string) {
  ctx.fillStyle = "#efe7d6";
  ctx.fillRect(0, 0, 640, 500);
  if (photo.complete && photo.naturalWidth) {
    const s = Math.min(580 / photo.naturalWidth, 380 / photo.naturalHeight);
    const w = photo.naturalWidth * s;
    const h = photo.naturalHeight * s;
    ctx.save();
    ctx.shadowColor = "rgba(60,40,20,0.35)";
    ctx.shadowBlur = 14;
    ctx.drawImage(photo, 320 - w / 2, 208 - h / 2, w, h);
    ctx.restore();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#231a12";
  ctx.font = `700 34px ${hand}`;
  ctx.fillText(cert.title, 320, 440, 590);
  ctx.fillStyle = "#8a5a30";
  ctx.font = `700 28px ${hand}`;
  ctx.fillText(`${cert.issuer} · ${cert.year}`, 320, 476, 590);
}
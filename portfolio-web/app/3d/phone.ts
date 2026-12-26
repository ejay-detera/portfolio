// A handset built in code (metal frame, black glass, lock screen) so it looks like a real phone.
import * as THREE from "three";
import { canvasTexture } from "./textures";

export const PHONE_W = 0.23;
export const PHONE_H = 0.46;

export const PHONE_LINKS = [
  { app: "GitHub", text: "See the code behind my projects", url: "https://github.com/ejay-detera" },
  { app: "LinkedIn", text: "See my experience and connect", url: "https://www.linkedin.com/in/e-jay-detera-56221532b/" },
  { app: "Mail", text: "edetera41@gmail.com", url: "mailto:edetera41@gmail.com" },
  { app: "Résumé", text: "Open my résumé (PDF)", url: "/E-jay-Detera-Resume.pdf" },
];

export const GITHUB_PATH =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

const sans = (size: number, weight = 600) => `${weight} ${size}px "Hanken Grotesk", sans-serif`;

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function appIcon(ctx: CanvasRenderingContext2D, app: string, x: number, y: number) {
  const s = 80;
  const colors: Record<string, [string, string]> = {
    GitHub: ["#33383f", "#0d1117"],
    LinkedIn: ["#1c86e0", "#0a5cb0"],
    Mail: ["#5ac8fa", "#1a6ff0"],
    Résumé: ["#ffb15c", "#e8650f"],
  };
  const gradient = ctx.createLinearGradient(x, y, x, y + s);
  gradient.addColorStop(0, colors[app][0]);
  gradient.addColorStop(1, colors[app][1]);
  box(ctx, x, y, s, s, 20, gradient);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  if (app === "GitHub") {
    ctx.save();
    ctx.translate(x + 14, y + 14);
    ctx.scale(52 / 24, 52 / 24);
    ctx.fill(new Path2D(GITHUB_PATH));
    ctx.restore();
  } else if (app === "LinkedIn") {
    ctx.textAlign = "center";
    ctx.font = "700 58px Arial, sans-serif";
    ctx.fillText("in", x + s / 2, y + s / 2 + 3);
    ctx.textAlign = "left";
  } else if (app === "Mail") {
    ctx.strokeRect(x + 16, y + 24, 48, 33);
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 25);
    ctx.lineTo(x + 40, y + 45);
    ctx.lineTo(x + 64, y + 25);
    ctx.stroke();
  } else {
    box(ctx, x + 22, y + 15, 36, 50, 5, "#fff");
    ctx.fillStyle = colors[app][1];
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 28, y + 25 + i * 9, i === 3 ? 14 : 24, 4);
  }
}

export function drawPhone(ctx: CanvasRenderingContext2D) {
  // Wallpaper: soft warm blobs, redrawn blurred behind each notification for the frosted-glass look.
  const wallpaper = document.createElement("canvas");
  wallpaper.width = 600;
  wallpaper.height = 1240;
  const w = wallpaper.getContext("2d")!;
  w.fillStyle = "#1b100c";
  w.fillRect(0, 0, 600, 1240);
  const blobs: [number, number, number, string][] = [
    [110, 180, 420, "#8a3b12"], [540, 420, 380, "#f97316"], [60, 760, 360, "#7a1f3d"],
    [470, 960, 400, "#c2641a"], [200, 1180, 330, "#3b1d52"],
  ];
  for (const [x, y, r, color] of blobs) {
    const g = w.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, `${color}00`);
    w.fillStyle = g;
    w.fillRect(0, 0, 600, 1240);
  }

  ctx.clearRect(0, 0, 600, 1240);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, 600, 1240, 76);
  ctx.clip();
  ctx.drawImage(wallpaper, 0, 0);

  const glass = (x: number, y: number, width: number, height: number, r: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    ctx.clip();
    ctx.filter = "blur(22px) saturate(1.5)";
    ctx.drawImage(wallpaper, 0, 0);
    ctx.filter = "none";
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    ctx.fillRect(x, y, width, height);
    ctx.restore();
    const edge = ctx.createLinearGradient(x, y, x + width, y + height);
    edge.addColorStop(0, "rgba(255,255,255,0.65)");
    edge.addColorStop(0.45, "rgba(255,255,255,0.08)");
    edge.addColorStop(1, "rgba(255,255,255,0.35)");
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    ctx.stroke();
  };

  const now = new Date();
  const clock = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, "");
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  // Status bar: time, signal, battery, and the camera island.
  ctx.font = sans(28, 700);
  ctx.fillText(clock, 52, 52);
  for (let i = 0; i < 4; i++) ctx.fillRect(446 + i * 11, 62 - (i + 1) * 6, 7, (i + 1) * 6);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.strokeRect(504, 40, 46, 23);
  ctx.fillRect(508, 44, 32, 15);
  ctx.fillRect(553, 46, 4, 11);
  box(ctx, 212, 24, 176, 52, 26, "#000");

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = sans(34);
  ctx.fillText(now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }), 300, 160);
  ctx.font = sans(176, 700);
  ctx.fillText(clock, 300, 282);

  ctx.textAlign = "left";
  PHONE_LINKS.forEach((link, i) => {
    const y = 420 + i * 160;
    glass(24, y, 552, 140, 40);
    appIcon(ctx, link.app, 48, y + 30);
    ctx.fillStyle = "#fff";
    ctx.font = sans(34, 700);
    ctx.fillText(link.app, 148, y + 50);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = sans(27, 500);
    ctx.fillText(link.text, 148, y + 96, 340);
    ctx.font = sans(22, 500);
    ctx.textAlign = "right";
    ctx.fillText(i === 0 ? "now" : `${i * 13}m ago`, 550, y + 50);
    ctx.textAlign = "left";
  });

  // Flashlight and camera buttons, home indicator.
  for (const x of [48, 456]) glass(x, 1080, 96, 96, 48);
  ctx.fillStyle = "#fff";
  ctx.fillRect(86, 1108, 20, 12);
  ctx.fillRect(90, 1120, 12, 30);
  box(ctx, 480, 1114, 48, 34, 7, "#fff");
  ctx.fillRect(494, 1106, 20, 10);
  ctx.fillStyle = "#6b3d25";
  ctx.beginPath();
  ctx.arc(504, 1131, 10, 0, Math.PI * 2);
  ctx.fill();
  box(ctx, 200, 1206, 200, 9, 5, "#fff");
  ctx.restore();
}

export function roundedShape(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

// A soft diagonal reflection, laid over screens and picture glass.
export function sheenTexture() {
  const { ctx, texture } = canvasTexture(256, 512);
  const g = ctx.createLinearGradient(0, 0, 256, 300);
  g.addColorStop(0, "rgba(255,255,255,0.5)");
  g.addColorStop(0.32, "rgba(255,255,255,0.12)");
  g.addColorStop(0.34, "rgba(255,255,255,0)");
  g.addColorStop(0.62, "rgba(255,255,255,0)");
  g.addColorStop(0.64, "rgba(255,255,255,0.1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  return texture;
}

export const sheenMaterial = (map: THREE.Texture, opacity: number) =>
  new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });

// Built upright, facing +z. `screen` is returned for hit testing.
export function makePhone(screenMap: THREE.Texture, sheen: THREE.Texture) {
  const phone = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x9a8f86, metalness: 0.9, roughness: 0.28 });
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedShape(PHONE_W - 0.008, PHONE_H - 0.008, 0.034), {
      depth: 0.014, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 4, curveSegments: 16,
    }),
    metal
  );
  body.position.z = -0.007;
  body.castShadow = body.receiveShadow = true;
  const flat = (w: number, h: number, r: number, material: THREE.Material, z: number) => {
    const geometry = new THREE.ShapeGeometry(roundedShape(w, h, r), 16);
    const pos = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = z;
    phone.add(mesh);
    return mesh;
  };
  phone.add(body);
  flat(PHONE_W - 0.008, PHONE_H - 0.008, 0.033, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.12 }), 0.0112);
  const screen = flat(PHONE_W - 0.018, (PHONE_W - 0.018) * (1240 / 600), 0.028,
    new THREE.MeshBasicMaterial({ map: screenMap, transparent: true, toneMapped: false }), 0.0116);
  flat(PHONE_W - 0.01, PHONE_H - 0.01, 0.032, sheenMaterial(sheen, 0.22), 0.0122);
  for (const [x, y, h] of [[-1, 0.09, 0.035], [-1, 0.045, 0.035], [1, 0.07, 0.06]]) {
    const button = new THREE.Mesh(new THREE.BoxGeometry(0.005, h, 0.008), metal);
    button.position.set((x * PHONE_W) / 2, y, 0);
    phone.add(button);
  }
  return { phone, screen };
}

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Power, Tv } from "lucide-react";

type ChannelMode = "off" | "ch1" | "ch2" | "ch3";

const CHANNELS: {
  id: Exclude<ChannelMode, "off">;
  code: string;
  tag: string;
  line1: string;
  line2: string;
  footer: string;
}[] = [
  {
    id: "ch1",
    code: "CH 01",
    tag: "SIGNAL LOCKED",
    line1: "SOFTWARE",
    line2: "ENGINEER",
    footer: "E-JAY P. DETERA · FULL-STACK",
  },
  {
    id: "ch2",
    code: "CH 02",
    tag: "CORE STACK",
    line1: "WEB · MOBILE",
    line2: "DATABASES",
    footer: "NEXT.JS · LARAVEL · POSTGRES",
  },
  {
    id: "ch3",
    code: "CH 03",
    tag: "AFFILIATION",
    line1: "PUP QC · BSIT",
    line2: "GDG CO-LEAD",
    footer: "SHIPPING PRODUCTION SYSTEMS",
  },
];

const NEXT_CHANNEL: Record<ChannelMode, ChannelMode> = {
  off: "ch1",
  ch1: "ch2",
  ch2: "ch3",
  ch3: "off",
};

function drawCrtScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: ChannelMode,
  transitionProgress: number, // 0..1 during ignition/shutoff/channel burst
  isTurningOff: boolean,
  tick: number
) {
  // Base dark phosphor surface
  ctx.fillStyle = "#100f0e";
  ctx.fillRect(0, 0, w, h);

  if (mode === "off" && !isTurningOff) {
    // Subtle dark glass phosphor reflection + blinking amber standby dot
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, "rgba(48, 44, 40, 0.42)");
    grad.addColorStop(1, "rgba(12, 11, 10, 0.95)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle alignment crosshair
    ctx.strokeStyle = "rgba(245, 242, 235, 0.08)";
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Standby indicator
    const pulseOn = Math.floor(tick / 6) % 2 === 0;
    ctx.fillStyle = pulseOn ? "#f97316" : "rgba(249, 115, 22, 0.25)";
    ctx.beginPath();
    ctx.arc(62, h - 54, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(245, 242, 235, 0.55)";
    ctx.font = '600 16px "Hanken Grotesk", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("STANDBY  //  CLICK TV TO POWER ON", 78, h - 49);
    return;
  }

  // CRT shutoff beam collapse
  if (isTurningOff) {
    const collapse = Math.max(0.015, 1 - transitionProgress);
    const beamH = h * collapse;
    const y0 = (h - beamH) / 2;
    ctx.fillStyle = "rgba(251, 211, 59, 0.85)";
    ctx.fillRect(20, y0, w - 40, Math.max(3, beamH));
    return;
  }

  // CRT warm-up vertical expand & static burst
  const openScale = Math.min(1, transitionProgress * 1.4);
  ctx.save();
  ctx.translate(0, h / 2);
  ctx.scale(1, Math.max(0.03, openScale));
  ctx.translate(0, -h / 2);

  // Phosphor glow backdrop
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.65);
  bgGrad.addColorStop(0, "#231e19");
  bgGrad.addColorStop(1, "#11100f");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Outer dashed CRT frame
  ctx.strokeStyle = "rgba(249, 115, 22, 0.45)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(32, 32, w - 64, h - 64);
  ctx.setLineDash([]);

  const active = CHANNELS.find((c) => c.id === mode) ?? CHANNELS[0];

  // Top telemetry bar
  ctx.fillStyle = "#f97316";
  ctx.font = '700 18px "Hanken Grotesk", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(`${active.code}  //  ${active.tag}`, 52, 72);

  ctx.fillStyle = "#fbd33b";
  ctx.textAlign = "right";
  ctx.fillText("60HZ · LIVE", w - 52, 72);

  // Main headline inside CRT
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5f2eb";
  ctx.font = '700 56px "Hanken Grotesk", sans-serif';
  ctx.fillText(active.line1, w / 2, h / 2 - 12);

  ctx.fillStyle = "#f97316";
  ctx.font = '700 54px "Hanken Grotesk", sans-serif';
  ctx.fillText(active.line2, w / 2, h / 2 + 48);

  // Dandelion accent underline bar
  ctx.fillStyle = "#fbd33b";
  ctx.fillRect(w / 2 - 44, h / 2 + 72, 88, 4);

  // Bottom broadcast footer
  ctx.fillStyle = "rgba(245, 242, 235, 0.72)";
  ctx.font = '600 16px "Hanken Grotesk", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(active.footer, 52, h - 52);

  // Blinking cursor block
  if (Math.floor(tick / 4) % 2 === 0) {
    ctx.fillStyle = "#fbd33b";
    ctx.fillRect(w - 66, h - 66, 12, 16);
  }

  // Static snow noise burst during first 45% of channel switch
  if (transitionProgress < 0.55) {
    const burst = 1 - transitionProgress / 0.55;
    ctx.fillStyle = `rgba(245, 242, 235, ${(0.28 * burst).toFixed(2)})`;
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 73 + tick * 41) % (w - 64)) + 32;
      const sy = ((i * 37 + tick * 29) % (h - 64)) + 32;
      const sw = 12 + ((i * 19) % 48);
      ctx.fillRect(sx, sy, sw, 2);
    }
  }

  // CRT horizontal scanlines
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }

  ctx.restore();
}

export default function HeroRetroTV() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [channel, setChannel] = useState<ChannelMode>("off");
  const [loaded, setLoaded] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const channelRef = useRef<ChannelMode>("off");
  const transitionRef = useRef<{ progress: number; turningOff: boolean; active: boolean }>({
    progress: 1,
    turningOff: false,
    active: false,
  });
  const clickKickRef = useRef(0);
  const redrawDirtyRef = useRef(true);
  const buttonMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const cycleChannel = useCallback((forced?: ChannelMode) => {
    const prev = channelRef.current;
    const next = forced ?? NEXT_CHANNEL[prev];
    channelRef.current = next;
    setChannel(next);

    transitionRef.current = {
      progress: 0,
      turningOff: next === "off" && prev !== "off",
      active: true,
    };
    clickKickRef.current = 1;
    redrawDirtyRef.current = true;
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    const wrapper = wrapperRef.current;
    if (!host || !wrapper) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const rafFallback = requestAnimationFrame(() => setWebglError(true));
      return () => cancelAnimationFrame(rafFallback);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(host.clientWidth || 460, host.clientHeight || 420);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      (host.clientWidth || 460) / (host.clientHeight || 420),
      0.1,
      50
    );
    camera.position.set(0, 0.1, 5.55);

    // Dark-studio 3-point lighting tailored to #171615 + orange rim
    const ambient = new THREE.AmbientLight(0xf5f2eb, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
    keyLight.position.set(-2.6, 3.4, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc8c2b8, 0.9);
    fillLight.position.set(3.2, -1.2, 2.8);
    scene.add(fillLight);

    const orangeRim = new THREE.PointLight(0xf97316, 4.2, 12);
    orangeRim.position.set(2.5, 1.4, -1.2);
    scene.add(orangeRim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Offscreen 2D canvas -> Three CanvasTexture for the CRT screen
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 640;
    screenCanvas.height = 480;
    const screenCtx = screenCanvas.getContext("2d");
    const crtTexture = new THREE.CanvasTexture(screenCanvas);
    crtTexture.colorSpace = THREE.SRGBColorSpace;
    crtTexture.anisotropy = 4;

    if (screenCtx) {
      drawCrtScreen(screenCtx, 640, 480, channelRef.current, 1, false, 0);
      crtTexture.needsUpdate = true;
    }

    const loader = new GLTFLoader();
    let tvGroup: THREE.Object3D | null = null;
    let disposed = false;

    loader.load(
      "/old_tv.glb",
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const matName = Array.isArray(obj.material)
            ? obj.material[0]?.name ?? ""
            : obj.material?.name ?? "";

          if (matName === "glassBack" || /glassBack/i.test(obj.name)) {
            // Remap UV attribute cleanly to [0..1] from local (x, z) coordinates
            const pos = obj.geometry.getAttribute("position");
            const uv = obj.geometry.getAttribute("uv");
            if (pos && uv) {
              obj.geometry.computeBoundingBox();
              const bb = obj.geometry.boundingBox!;
              const spanX = Math.max(0.001, bb.max.x - bb.min.x);
              const spanZ = Math.max(0.001, bb.max.z - bb.min.z);
              for (let i = 0; i < pos.count; i++) {
                const px = pos.getX(i);
                const pz = pos.getZ(i);
                const u = (px - bb.min.x) / spanX;
                const v = (pz - bb.min.z) / spanZ;
                uv.setXY(i, u, v);
              }
              uv.needsUpdate = true;
            }
            obj.material = new THREE.MeshBasicMaterial({
              map: crtTexture,
              toneMapped: false,
            });
          } else if (matName === "Glass" || /_Glass_/i.test(obj.name)) {
            obj.material = new THREE.MeshPhysicalMaterial({
              color: 0x171615,
              transparent: true,
              opacity: 0.14,
              roughness: 0.06,
              metalness: 0.1,
              reflectivity: 0.75,
              depthWrite: false,
            });
          } else if (matName === "buttonWhite" || /buttonWhite/i.test(obj.name)) {
            const mat = new THREE.MeshStandardMaterial({
              color: 0xe6e1d6,
              roughness: 0.35,
              metalness: 0.1,
              emissive: new THREE.Color(0xf97316),
              emissiveIntensity: 0.15,
            });
            buttonMatRef.current = mat;
            obj.material = mat;
          }
        });

        // Normalize bounding box & center onto pivot so full TV + antennas frame cleanly
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.05 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -center.y * scale - 0.02, -center.z * scale);

        pivot.add(root);
        tvGroup = root;
        // Slight heroic starting angle
        pivot.rotation.set(0.06, -0.22, 0);
        setLoaded(true);
      },
      undefined,
      () => {
        if (!disposed) setWebglError(true);
      }
    );

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    // Pointer tilt tracking (desktop fine-pointer)
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!isFinePointer || reducedMotion) return;
      const rect = wrapper.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    wrapper.addEventListener("pointermove", onPointerMove);
    wrapper.addEventListener("pointerleave", onPointerLeave);

    // Click raycasting on the canvas
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 8) return; // ignore drags
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = tvGroup ? raycaster.intersectObject(tvGroup, true) : [];
      if (hits.length > 0) {
        cycleChannel();
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // Offscreen + tab-visibility auto-pause
    let inView = true;
    let tabVisible = !document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let tickAccumulator = 0;
    let tickCount = 0;

    const animate = (now: number) => {
      if (disposed || !inView || !tabVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Update CRT ignition / shutoff progress
      if (transitionRef.current.active) {
        transitionRef.current.progress = Math.min(1, transitionRef.current.progress + dt * 3.1);
        redrawDirtyRef.current = true;
        if (transitionRef.current.progress >= 1) {
          transitionRef.current.active = false;
          transitionRef.current.turningOff = false;
        }
      }

      // Redraw CRT canvas on tick (~8fps for cursor blink / standby pulse) or when dirty
      tickAccumulator += dt;
      if (tickAccumulator >= 0.13) {
        tickAccumulator = 0;
        tickCount += 1;
        redrawDirtyRef.current = true;
      }

      if (redrawDirtyRef.current && screenCtx) {
        drawCrtScreen(
          screenCtx,
          640,
          480,
          channelRef.current,
          transitionRef.current.progress,
          transitionRef.current.turningOff,
          tickCount
        );
        crtTexture.needsUpdate = true;
        redrawDirtyRef.current = false;
      }

      // Button glow + recoil kick
      if (buttonMatRef.current) {
        const targetGlow = channelRef.current === "off" ? 0.15 : 1.35;
        buttonMatRef.current.emissiveIntensity +=
          (targetGlow - buttonMatRef.current.emissiveIntensity) * 0.12;
      }

      clickKickRef.current *= Math.pow(0.015, dt);
      if (clickKickRef.current < 0.005) clickKickRef.current = 0;

      // Smooth damped tilt & gentle ambient float
      const t = now * 0.001;
      const idleRotY = reducedMotion ? -0.22 : -0.22 + Math.sin(t * 0.65) * 0.09;
      const idleRotX = reducedMotion ? 0.06 : 0.06 + Math.cos(t * 0.5) * 0.03;
      const targetRotY = idleRotY + pointerX * 0.28;
      const targetRotX = idleRotX + pointerY * 0.14 + clickKickRef.current * 0.08;
      const targetPosY = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.035;

      pivot.rotation.y += (targetRotY - pivot.rotation.y) * (reducedMotion ? 1 : 0.08);
      pivot.rotation.x += (targetRotX - pivot.rotation.x) * (reducedMotion ? 1 : 0.08);
      pivot.position.y += (targetPosY - pivot.position.y) * 0.08;

      const kickScale = 1 - clickKickRef.current * 0.035;
      pivot.scale.setScalar(kickScale);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (rafId === null && inView && tabVisible && !disposed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(wrapper);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver.disconnect();
      wrapper.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
      crtTexture.dispose();
      renderer.dispose();
    };
  }, [cycleChannel]);

  const activeChannel = CHANNELS.find((c) => c.id === channel);

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col items-center select-none">
      {/* 3D Canvas Stage */}
      <div className="relative w-full h-[300px] sm:h-[380px] lg:h-[440px]">
        {/* Architectural Dashed Framing Crosshairs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 border border-dashed border-[var(--line)]/60"
        />

        {!loaded && !webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--text-faint)]">
            <Tv className="w-5 h-5 text-[var(--accent)] animate-pulse" />
            <span>Initializing CRT Hardware…</span>
          </div>
        )}

        {webglError ? (
          <button
            type="button"
            onClick={() => cycleChannel()}
            className="absolute inset-6 border border-dashed border-[var(--line-strong)] bg-[var(--bg-sunken)] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <span className="text-eyebrow text-[var(--accent)] mb-2">
              {activeChannel ? `${activeChannel.code} // LIVE` : "CRT STANDBY"}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              {activeChannel ? `${activeChannel.line1} ${activeChannel.line2}` : "CLICK TO POWER ON"}
            </span>
          </button>
        ) : (
          <div
            ref={canvasHostRef}
            role="button"
            tabIndex={0}
            aria-label="Interactive 3D Retro TV — click to power on or switch channels"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                cycleChannel();
              }
            }}
            className="w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          />
        )}
      </div>

      {/* Hardware Telemetry & Accessible Channel Controls */}
      <div className="w-full max-w-[440px] mt-2 px-4 py-2.5 border border-dashed border-[var(--line)] bg-[var(--bg-sunken)] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => cycleChannel()}
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <Power
            className={`w-3.5 h-3.5 transition-colors ${
              channel === "off" ? "text-[var(--accent)]" : "text-[var(--highlight)]"
            }`}
          />
          <span>{channel === "off" ? "Power On TV" : `${activeChannel?.code} · Next`}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {CHANNELS.map((ch) => {
            const isOn = channel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => cycleChannel(ch.id)}
                className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] tabular-nums border transition-colors cursor-pointer ${
                  isOn
                    ? "bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]"
                    : "border-dashed border-[var(--line-strong)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--text)]"
                }`}
              >
                {ch.code.replace("CH ", "")}
              </button>
            );
          })}
          {channel !== "off" && (
            <button
              type="button"
              onClick={() => cycleChannel("off")}
              className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] border border-dashed border-[var(--line)] text-[var(--text-faint)] hover:text-[var(--text)] cursor-pointer"
            >
              OFF
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

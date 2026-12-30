"use client";

// 3D version of the portfolio. Content comes from the same lists as the 2D site.
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Caveat } from "next/font/google";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PROJECTS } from "../components/Projects";
import { MILESTONES } from "../components/Experience";
import { CERTIFICATES } from "../components/Certificates";
import { SKILL_GROUPS } from "../components/Skills";
import { CREDITS } from "./credits";
import { PHONE_H, PHONE_LINKS, PHONE_W, drawPhone, makePhone, roundedShape, sheenMaterial, sheenTexture } from "./phone";
import {
  BIO, TV_H, TV_W, canvasTexture,
  drawCertificate, drawIdCard, drawIdle, drawNote, drawNotepad, drawProject, drawSheet, drawSkills,
} from "./textures";

const hand = Caveat({ subsets: ["latin"], weight: ["700"] });

type SectionId = "about" | "projects" | "skills" | "experience" | "certificates" | "contact" | "credits";

const SECTIONS: { id: SectionId; label: string; object: string }[] = [
  { id: "about", label: "About me", object: "Rubik's cube and ID" },
  { id: "projects", label: "Projects", object: "TV" },
  { id: "skills", label: "Skills", object: "Keyboard" },
  { id: "experience", label: "Leadership Experience", object: "Folder" },
  { id: "certificates", label: "Certificates", object: "Frames" },
  { id: "contact", label: "Contact", object: "Phone" },
  { id: "credits", label: "Model credits", object: "" },
];

// The camera rests here; things you open come to meet it.
const HOME = [0, 2.3, 4.25, 0, 0.45, -0.2] as const;

// Which way the plant faces, so its fuller side is towards the camera.
const PLANT_TURN = 2.4;

// Something that can leave its place on the desk and come to the camera.
type Held = {
  obj: THREE.Object3D;
  section: SectionId;
  t: number;
  delay: number;
  home: { pos: THREE.Vector3; quat: THREE.Quaternion; scale: number };
  hideAtHome: boolean;
  // Size of the view it needs, its offset from the middle, and its scale when held.
  stage: (aspect: number, focused: number | null) => { w: number; h: number; x: number; y: number; scale: number; lift: number };
  turn?: THREE.Quaternion;
};

export default function DeskScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<SectionId | null>(null);
  const channelRef = useRef(0);
  const focusRef = useRef<number | null>(null);
  const redrawTvRef = useRef<() => void>(() => {});
  const redrawNoteRef = useRef<() => void>(() => {});
  const shadowDirtyRef = useRef(true);
  // The free camera on the desk. The scene fills these in.
  const dollyRef = useRef<(factor: number) => void>(() => {});
  const resetRef = useRef<() => void>(() => {});
  // Lens zoom for whatever is open, and how far that view has been dragged (in pixels).
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  // (mx, my) is the point to zoom towards, measured from the middle of the screen.
  const zoomBy = useCallback((factor: number, mx = 0, my = 0) => {
    if (!activeRef.current) return dollyRef.current(factor);
    const from = zoomRef.current;
    const to = Math.min(3.5, Math.max(0.85, from * factor));
    const pan = panRef.current;
    panRef.current = { x: ((mx + pan.x) * to) / from - mx, y: ((my + pan.y) * to) / from - my };
    zoomRef.current = to;
  }, []);
  const [active, setActive] = useState<SectionId | null>(null);
  const [channel, setChannel] = useState(0);
  const [hovered, setHovered] = useState<SectionId | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    activeRef.current = active;
    if (channelRef.current !== channel) {
      channelRef.current = channel;
      redrawNoteRef.current();
    }
    focusRef.current = null;
    redrawTvRef.current();
    shadowDirtyRef.current = true;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "+" || e.key === "=") zoomBy(1.25);
      if (e.key === "-") zoomBy(0.8);
      if (active !== "projects") return;
      if (e.key === "ArrowRight") setChannel((c) => (c + 1) % PROJECTS.length);
      if (e.key === "ArrowLeft") setChannel((c) => (c + PROJECTS.length - 1) % PROJECTS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, channel, zoomBy]);

  // Start every section un-zoomed.
  useEffect(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
  }, [active]);

  useEffect(() => {
    const host = hostRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      const raf = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(raf);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x171210);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 40);
    const lookAt = new THREE.Vector3(HOME[3], HOME[4], HOME[5]);
    camera.position.set(HOME[0], HOME[1], HOME[2]);

    // Dim room: the desk lamp does the lighting.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.16;
    room.dispose();
    pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xffe7cc, 0x2a1a10, 0.35));
    const beam = new THREE.SpotLight(0xffcf96, 22, 0, 1.25, 0.85, 1.4);
    beam.position.set(-1.1, 0.8, -0.3);
    beam.target.position.set(0.2, 0, 0.25);
    beam.castShadow = true;
    beam.shadow.mapSize.set(2048, 2048);
    beam.shadow.normalBias = 0.02;
    beam.shadow.radius = 5;
    scene.add(beam, beam.target);
    const glow = new THREE.PointLight(0xffb066, 2.2, 6, 1.6);
    glow.position.copy(beam.position);
    scene.add(glow);

    const textures: THREE.Texture[] = [environment.texture];
    const paint = (w: number, h: number) => {
      const made = canvasTexture(w, h);
      textures.push(made.texture);
      return made;
    };
    const image = (src: string, onReady: () => void) => {
      const img = new window.Image();
      img.onload = onReady;
      img.src = src;
      return img;
    };

    const addBox = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };
    // A sheet with a gentle curl, so paper does not look like a flat sticker.
    const paper = (w: number, h: number, map: THREE.Texture, curl = 0.02) => {
      const geometry = new THREE.PlaneGeometry(w, h, 12, 12);
      const pos = geometry.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / w + 0.5;
        const v = 0.5 - pos.getY(i) / h;
        pos.setZ(i, curl * (v ** 3 * (0.4 + u)));
      }
      geometry.computeVertexNormals();
      return new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({ map, color: 0xeee4d4, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
    };

    const FLOOR = -1.5;
    const planks = paint(512, 512);
    for (let i = 0; i < 8; i++) {
      planks.ctx.fillStyle = ["#5b3a24", "#654129", "#513320", "#5f3d26"][i % 4];
      planks.ctx.fillRect(i * 64, 0, 62, 512);
      planks.ctx.fillStyle = "#2a1a10";
      planks.ctx.fillRect(i * 64 + 62, 0, 2, 512);
      planks.ctx.fillRect(i * 64, (i * 197) % 512, 62, 3);
      planks.ctx.fillStyle = "rgba(20,10,5,0.18)";
      for (let g = 0; g < 14; g++) planks.ctx.fillRect(i * 64 + ((g * 23) % 58), (g * 89 + i * 41) % 470, 1, 40 + (g % 4) * 14);
    }
    planks.texture.wrapS = planks.texture.wrapT = THREE.RepeatWrapping;
    planks.texture.repeat.set(6, 6);
    (addBox(14, 0.1, 18, 0xffffff, 0, FLOOR - 0.05, 7.6).material as THREE.MeshStandardMaterial).map = planks.texture;
    addBox(14, 7, 0.1, 0x3d2516, 0, 1.5, -1.35).castShadow = false;
    // Side walls, so looking around from the side never shows empty space.
    for (const x of [-6.5, 6.5]) addBox(0.1, 7, 18, 0x3d2516, x, 1.5, 7.6).castShadow = false;
    const mat = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedShape(1.95, 0.62, 0.07)),
      new THREE.MeshStandardMaterial({ color: 0x3a1f14, roughness: 0.75 })
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(-0.22, 0.002, 0.43);
    mat.receiveShadow = true;
    scene.add(mat);

    const clickable: THREE.Object3D[] = [];
    const held: Held[] = [];
    const tag = (obj: THREE.Object3D, id: SectionId) => {
      obj.userData.section = id;
      clickable.push(obj);
    };
    const hold = (
      obj: THREE.Object3D,
      section: SectionId,
      stage: Held["stage"],
      options: { delay?: number; hideAtHome?: boolean; turn?: THREE.Quaternion } = {}
    ) => {
      held.push({
        obj, section, stage, t: 0, delay: options.delay ?? 0, turn: options.turn,
        hideAtHome: options.hideAtHome ?? false,
        home: { pos: obj.position.clone(), quat: obj.quaternion.clone(), scale: obj.scale.x },
      });
      obj.visible = !options.hideAtHome;
    };

    // Folder with a cover that opens, and one page per role inside it.
    const folder = new THREE.Group();
    folder.position.set(-0.75, 0.02, 0.45);
    folder.rotation.y = 0.12;
    const manila = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.9 });
    const slab = (w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), manila);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    };
    folder.add(slab(0.62, 0.012, 0.46));
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.028, -0.23);
    const cover = slab(0.62, 0.01, 0.46);
    cover.position.z = 0.23;
    const tab = slab(0.22, 0.01, 0.07);
    tab.position.set(-0.17, 0, -0.03);
    const label = paint(500, 200);
    const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshStandardMaterial({ map: label.texture }));
    labelMesh.rotation.x = -Math.PI / 2;
    labelMesh.position.set(0, 0.007, 0.25);
    hinge.add(cover, tab, labelMesh);
    folder.add(hinge);
    scene.add(folder);
    tag(folder, "experience");

    const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.12));
    const sheets = MILESTONES.map((_, i) => {
      const art = paint(640, 830);
      const mesh = paper(0.46, 0.6, art.texture, 0.015);
      mesh.position.set(-0.75 + i * 0.004, 0.028 + i * 0.001, 0.45);
      mesh.quaternion.copy(flat);
      mesh.scale.setScalar(0.62);
      mesh.userData.sheet = i;
      scene.add(mesh);
      tag(mesh, "experience");
      hold(
        mesh,
        "experience",
        (aspect, focused) => {
          const cols = aspect > 1 ? 3 : 2;
          const rows = Math.ceil(MILESTONES.length / cols);
          const inRow = Math.min(cols, MILESTONES.length - Math.floor(i / cols) * cols);
          const w = cols * 0.5;
          const h = rows * 0.63;
          if (focused === i) return { w, h, x: 0, y: 0, scale: Math.min(1.9, h / 0.6), lift: 0.12 };
          return {
            w, h, scale: 1, lift: i * 0.002,
            x: ((i % cols) - (inRow - 1) / 2) * 0.5,
            y: ((rows - 1) / 2 - Math.floor(i / cols)) * 0.62,
          };
        },
        { delay: 0.25 + i * 0.09, hideAtHome: true }
      );
      return art;
    });

    // Notepad that slides up for "about me".
    const notepadArt = paint(1080, 720);
    const notepad = paper(1.2, 0.8, notepadArt.texture, 0.03);
    notepad.position.set(0, -2.2, 2.4);
    scene.add(notepad);
    tag(notepad, "about");
    // Room for the cube beside the notepad on wide screens, above it on tall ones.
    const aboutSize = (aspect: number) => (aspect > 1.1 ? { w: 1.75, h: 0.85 } : { w: 1.25, h: 1.45 });
    hold(
      notepad,
      "about",
      (aspect) => ({ ...aboutSize(aspect), x: aspect > 1.1 ? -0.22 : 0, y: aspect > 1.1 ? 0.02 : -0.2, scale: 1, lift: 0 }),
      { hideAtHome: true, delay: 0.15 }
    );

    // ID card and lanyard beside the cube.
    const idArt = paint(640, 400);
    const idCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.008, 0.2),
      [0, 1, 2, 3, 4, 5].map((face) =>
        face === 2
          ? new THREE.MeshStandardMaterial({ map: idArt.texture, roughness: 0.35 })
          : new THREE.MeshStandardMaterial({ color: 0xf5f2eb })
      )
    );
    idCard.position.set(0.82, 0.006, 0.62);
    idCard.rotation.y = -0.16;
    idCard.castShadow = idCard.receiveShadow = true;
    scene.add(idCard);
    tag(idCard, "about");
    const strap = new THREE.CatmullRomCurve3(
      [[0.69, 0.012, 0.64], [0.6, 0.008, 0.6], [0.61, 0.008, 0.28], [0.7, 0.008, 0.16], [0.71, 0.008, 0.46], [0.68, 0.012, 0.62]].map(
        (p) => new THREE.Vector3(...(p as [number, number, number]))
      )
    );
    const lanyard = new THREE.Mesh(new THREE.TubeGeometry(strap, 60, 0.007, 8), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    lanyard.castShadow = true;
    scene.add(lanyard);

    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => setProgress(Math.min(0.99, loaded / total));
    manager.onLoad = () => setProgress(1);

    const sheen = sheenTexture();
    textures.push(sheen);
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.45 });
    const frames = CERTIFICATES.map((cert, i) => {
      const art = paint(640, 500);
      const photo = image(cert.image, () => {
        drawCertificate(art.ctx, cert, photo, hand.style.fontFamily);
        art.texture.needsUpdate = true;
      });
      const frame = new THREE.Group();
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.328),
        new THREE.MeshBasicMaterial({ map: art.texture, color: 0xcfc6b6 })
      );
      face.position.z = 0.012;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.328), sheenMaterial(sheen, 0.16));
      glass.position.z = 0.014;
      frame.add(face, glass);
      for (const [w, h, x, y] of [[0.47, 0.028, 0, 0.176], [0.47, 0.028, 0, -0.176], [0.028, 0.33, -0.221, 0], [0.028, 0.33, 0.221, 0]]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), wood);
        bar.position.set(x, y, 0.012);
        bar.castShadow = true;
        frame.add(bar);
      }
      const topCols = Math.ceil(CERTIFICATES.length / 2);
      const top = i < topCols;
      const inWallRow = top ? topCols : CERTIFICATES.length - topCols;
      const col = top ? i : i - topCols;
      frame.position.set((col - (inWallRow - 1) / 2) * 0.52, top ? 1.78 : 1.36, -1.28);
      frame.userData.sheet = i;
      scene.add(frame);
      tag(frame, "certificates");
      hold(
        frame,
        "certificates",
        (aspect, focused) => {
          const cols = aspect > 1 ? Math.min(4, Math.ceil(CERTIFICATES.length / 2)) : 2;
          const rows = Math.ceil(CERTIFICATES.length / cols);
          const row = Math.floor(i / cols);
          const inRow = Math.min(cols, CERTIFICATES.length - row * cols);
          const w = cols * 0.5;
          const h = rows * 0.4;
          if (focused === i) return { w, h, x: 0, y: 0, scale: Math.min(w / 0.5, h / 0.38), lift: 0.15 };
          return { w, h, scale: 1, lift: 0, x: (i - row * cols - (inRow - 1) / 2) * 0.5, y: ((rows - 1) / 2 - row) * 0.4 };
        },
        { delay: i * 0.06 }
      );
      return { art, cert, photo };
    });

    // A page of tools that comes out of the keyboard.
    const toolsArt = paint(900, 1150);
    const tools = paper(0.82, 1.05, toolsArt.texture, 0.03);
    tools.position.set(0, -2.2, 2.4);
    scene.add(tools);
    tag(tools, "skills");
    hold(tools, "skills", () => ({ w: 0.86, h: 1.1, x: 0, y: 0, scale: 1, lift: 0 }), { hideAtHome: true });

    // TV screen and the note stuck to its bezel.
    const tv = paint(TV_W, TV_H);
    let tvScreen: THREE.Mesh | null = null;
    const screenCenter = new THREE.Vector3();
    const screenSize = new THREE.Vector3();
    const shots = PROJECTS.map((p, i) =>
      image(p.image, () => {
        if (activeRef.current === "projects" && channelRef.current === i) drawTv();
      })
    );
    const noteArt = paint(640, 760);
    const note = paper(0.24, 0.285, noteArt.texture, 0.03);
    note.rotation.z = -0.13;
    note.visible = false;
    scene.add(note);
    const tape = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.036),
      new THREE.MeshBasicMaterial({ color: 0xf6e7bd, transparent: true, opacity: 0.72 })
    );
    tape.position.set(-0.098, 0.142, 0.004);
    tape.rotation.z = 0.75;
    note.add(tape);

    // Phone, lying face up. It stands up to face you when opened.
    const phoneArt = paint(600, 1240);
    const handset = makePhone(phoneArt.texture, sheen);
    const phoneScreen = handset.screen;
    handset.phone.rotation.x = -Math.PI / 2;
    const phone = new THREE.Group();
    phone.add(handset.phone);
    phone.position.set(1.32, 0.012, 0.42);
    phone.rotation.y = -0.18;
    scene.add(phone);
    tag(phone, "contact");
    hold(phone, "contact", () => ({ w: PHONE_W * 1.15, h: PHONE_H * 1.12, x: 0, y: 0, scale: 1, lift: 0 }), {
      turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
    });
    const photo = image("/ejay-hoodie-cropped.png", () => drawId());
    const portrait = image("/ejay-hoodie-portrait.png", () => drawBio());

    const drawTv = () => {
      if (activeRef.current === "projects") drawProject(tv.ctx, channelRef.current, shots[channelRef.current]);
      else drawIdle(tv.ctx);
      tv.texture.needsUpdate = true;
    };
    const drawStickyNote = () => {
      drawNote(noteArt.ctx, channelRef.current, hand.style.fontFamily);
      noteArt.texture.needsUpdate = true;
    };
    const drawBio = () => {
      drawNotepad(notepadArt.ctx, portrait, hand.style.fontFamily);
      notepadArt.texture.needsUpdate = true;
    };
    const drawId = () => {
      drawIdCard(idArt.ctx, photo);
      idArt.texture.needsUpdate = true;
    };
    const drawLabel = () => {
      label.ctx.fillStyle = "#f1ead9";
      label.ctx.fillRect(0, 0, 500, 200);
      label.ctx.fillStyle = "#231a12";
      label.ctx.font = `700 72px ${hand.style.fontFamily}`;
      label.ctx.textAlign = "center";
      label.ctx.textBaseline = "middle";
      label.ctx.fillText("leadership", 250, 74, 440);
      label.ctx.fillText("experience", 250, 134, 440);
      label.texture.needsUpdate = true;
    };
    const drawTextTextures = () => {
      const font = hand.style.fontFamily;
      drawStickyNote();
      sheets.forEach((sheet, i) => {
        drawSheet(sheet.ctx, i, font);
        sheet.texture.needsUpdate = true;
      });
      drawBio();
      drawSkills(toolsArt.ctx, font);
      toolsArt.texture.needsUpdate = true;
      frames.forEach((f) => {
        drawCertificate(f.art.ctx, f.cert, f.photo, font);
        f.art.texture.needsUpdate = true;
      });
      drawLabel();
    };
    const drawAll = () => {
      drawTextTextures();
      drawId();
      drawPhone(phoneArt.ctx);
      phoneArt.texture.needsUpdate = true;
      drawTv();
    };
    redrawTvRef.current = drawTv;
    redrawNoteRef.current = drawStickyNote;
    drawAll();
    Promise.all([document.fonts.ready, document.fonts.load(`700 40px ${hand.style.fontFamily}`)]).then(() => {
      if (disposed) return;
      drawTextTextures();
      drawPhone(phoneArt.ctx);
      phoneArt.texture.needsUpdate = true;
      drawTv();
    });

    // Models. `size` is the largest dimension in scene units; `pos` is the bottom center.
    const loader = new GLTFLoader(manager);
    loader.setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;
    let cube: THREE.Object3D | null = null;
    const cubies: THREE.Object3D[] = [];

    const place = (
      file: string,
      size: number,
      pos: [number, number, number],
      rot: [number, number, number] = [0, 0, 0],
      onReady?: (holder: THREE.Group, model: THREE.Object3D) => void
    ) => {
      loader.load(`/${file}`, (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const turned = new THREE.Group();
        turned.add(model);
        turned.rotation.set(...rot);
        turned.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(turned, true);
        const dims = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = size / (Math.max(dims.x, dims.y, dims.z) || 1);
        turned.scale.setScalar(scale);
        turned.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        const holder = new THREE.Group();
        holder.add(turned);
        holder.position.set(...pos);
        model.traverse((o) => {
          if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
        });
        scene.add(holder);
        holder.updateMatrixWorld(true);
        onReady?.(holder, model);
        shadowDirtyRef.current = true;
      });
    };

    // Desk: find its real top surface, then squash it so that surface is at y = 0.
    place("computer_desk.glb", 3.6, [0, FLOOR, 0], [0, 0, 0], (holder) => {
      const ray = new THREE.Raycaster(new THREE.Vector3(0.3, 10, 0.3), new THREE.Vector3(0, -1, 0));
      const top = ray.intersectObject(holder, true)[0]?.point.y;
      if (top !== undefined) holder.scale.y = -FLOOR / (top - FLOOR);
    });

    place("old_tv.glb", 1.15, [0.05, 0, -0.6], [0, 0, 0], (holder, model) => {
      model.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const name = (o.material as THREE.Material).name;
        if (name === "glassBack") {
          const p = o.geometry.getAttribute("position");
          const uv = o.geometry.getAttribute("uv");
          o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox!;
          for (let i = 0; i < p.count; i++) {
            uv.setXY(i, (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (p.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z));
          }
          uv.needsUpdate = true;
          o.material = new THREE.MeshBasicMaterial({ map: tv.texture, toneMapped: false });
          tvScreen = o;
        } else if (name === "Glass") {
          o.material = new THREE.MeshPhysicalMaterial({ color: 0x171615, transparent: true, opacity: 0.12, depthWrite: false });
        }
      });
      holder.updateMatrixWorld(true);
      if (tvScreen) {
        const bounds = new THREE.Box3().setFromObject(tvScreen);
        bounds.getCenter(screenCenter);
        bounds.getSize(screenSize);
        // Rest the note on the TV's own surface, at the right-hand edge of the screen.
        const x = screenCenter.x + screenSize.x / 2 + 0.105;
        const y = screenCenter.y + screenSize.y * 0.2;
        const ray = new THREE.Raycaster();
        // Sample the whole area under the note, so no edge of the TV pokes through it.
        let front = screenCenter.z;
        for (let dx = -0.14; dx <= 0.14; dx += 0.07) {
          for (let dy = -0.16; dy <= 0.16; dy += 0.08) {
            ray.set(new THREE.Vector3(x + dx, y + dy, 5), new THREE.Vector3(0, 0, -1));
            front = Math.max(front, ray.intersectObject(holder, true)[0]?.point.z ?? front);
          }
        }
        note.position.set(x, y, front + 0.008);
        note.visible = true;
      }
      tag(holder, "projects");
    });

    place("keyboard.glb", 1.0, [0.05, 0, 0.45], [0, 0, 0], (h) => tag(h, "skills"));

    place("rubiks_cube.glb", 0.24, [0.88, 0, 0.3], [0, 0.6, 0], (h, model) => {
      cube = h;
      model.traverse((o) => {
        if (/^Rubiks\d*$/.test(o.name)) cubies.push(o);
      });
      tag(h, "about");
      // The holder sits at the cube's base, so drop it by half its height to centre it.
      hold(
        h,
        "about",
        (aspect) => ({ ...aboutSize(aspect), x: aspect > 1.1 ? 0.64 : 0, y: aspect > 1.1 ? -0.17 : 0.32, scale: 1.4, lift: 0.05 }),
        { turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, 0, 0)) }
      );
    });
    place("coffee_mug_school_project.glb", 0.25, [1.08, 0, -0.12]);
    place("desk_lamp.glb", 0.95, [-1.5, 0, -0.45], [0, 0.5, 0], (holder, model) => {
      let bulb: THREE.Object3D | null = null;
      model.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.castShadow = false; // the shade would otherwise block its own light
        if (o.name.startsWith("Sphere020")) {
          bulb = o;
          o.material = new THREE.MeshBasicMaterial({ color: 0xffe3b0 });
        }
      });
      if (!bulb) return;
      holder.updateMatrixWorld(true);
      new THREE.Box3().setFromObject(bulb).getCenter(beam.position);
      beam.position.y -= 0.06;
      glow.position.copy(beam.position);
    });
    place("free_pothos_potted_plant_-_money_plant.glb", 0.85, [1.55, 0, -0.55], [0, 0, 0], (h, model) => {
      h.rotation.y = PLANT_TURN;
      // Blended leaves draw in the wrong order and look broken. Cut them out instead.
      model.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const material = o.material as THREE.MeshStandardMaterial;
        if (material.transparent) {
          material.transparent = false;
          material.alphaTest = 0.5;
          material.depthWrite = true;
          material.needsUpdate = true;
        }
      });
    });
    place("headphones.glb", 0.4, [-1.42, 0, 0.45], [-Math.PI / 2, 0, 0], (h) => {
      h.rotation.y = 0.5;
    });
    // Modelled standing on its grips, facing away: turn it round, then tip it back until it rests flat.
    place("game_controller-_version_1.glb", 0.38, [-0.82, 0, -0.18], [0.4 - Math.PI / 2, Math.PI, 0], (h, model) => {
      h.rotation.y = 0.35;
      // This file uses an old material format that three.js no longer reads.
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) o.material = new THREE.MeshStandardMaterial({ color: 0x2b2a28, roughness: 0.5 });
      });
    });
    // Its bright blue fabric fights the room, so repaint it dark leather.
    place("office_chair.glb", 1.9, [2.8, FLOOR, 1.0], [0, -2.4, 0], (_h, model) => {
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) o.material = new THREE.MeshStandardMaterial({ color: 0x241712, roughness: 0.55 });
      });
    });

    // Rubik's cube: quarter turns of one layer at a time.
    let twist: { pivot: THREE.Group; axis: "x" | "y" | "z"; angle: number; parent: THREE.Object3D } | null = null;
    let twistsLeft = 0;
    let turnCount = 0;
    const startTwist = () => {
      const parent = cubies[0]?.parent;
      if (!parent) return;
      const axis = (["x", "y", "z"] as const)[turnCount % 3];
      parent.updateWorldMatrix(true, true);
      const centers = cubies.map((c) => parent.worldToLocal(new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3())));
      const values = centers.map((c) => c[axis]);
      const middle = (Math.min(...values) + Math.max(...values)) / 2;
      const half = (Math.max(...values) - Math.min(...values)) / 2;
      const edge = middle + (turnCount % 2 ? -half : half);
      const pivot = new THREE.Group();
      parent.add(pivot);
      cubies.filter((_, i) => Math.abs(centers[i][axis] - edge) < half / 2).forEach((c) => pivot.attach(c));
      twist = { pivot, axis, angle: 0, parent };
      turnCount++;
    };

    // Free camera: drag to orbit, scroll to fly towards the cursor, right-drag to move, WASD to walk.
    // `rig` is where the visitor wants to be; the real camera follows it whenever nothing is open.
    const rig = camera.clone();
    const controls = new OrbitControls(rig, renderer.domElement);
    controls.target.copy(lookAt);
    controls.zoomToCursor = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.5;
    controls.maxDistance = 5.5;
    controls.minAzimuthAngle = -1.45; // the wall is behind the desk
    controls.maxAzimuthAngle = 1.45;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = 1.62;
    controls.update();
    controls.saveState();
    const reach = new THREE.Box3(new THREE.Vector3(-2.2, -0.4, -0.9), new THREE.Vector3(2.2, 1.9, 1.4));
    const keepInReach = () => {
      const excess = controls.target.clone();
      reach.clampPoint(controls.target, controls.target);
      rig.position.add(excess.subVectors(controls.target, excess));
      rig.position.y = Math.max(rig.position.y, -0.6);
      rig.position.z = Math.max(rig.position.z, -0.9);
    };
    dollyRef.current = (factor) => {
      const offset = rig.position.clone().sub(controls.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() / factor, controls.minDistance, controls.maxDistance));
      rig.position.copy(controls.target).add(offset);
    };
    resetRef.current = () => controls.reset();
    const walking = new Set<string>();
    const WALK: Record<string, [number, number, number]> = {
      KeyW: [0, 0, 1], KeyS: [0, 0, -1], KeyA: [-1, 0, 0], KeyD: [1, 0, 0], KeyQ: [0, -1, 0], KeyE: [0, 1, 0],
      ArrowUp: [0, 0, 1], ArrowDown: [0, 0, -1], ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0],
    };
    const onWalk = (e: KeyboardEvent) => {
      if (WALK[e.code] && !e.ctrlKey && !e.metaKey && !e.altKey) walking.add(e.code);
    };
    const onStop = (e: KeyboardEvent) => walking.delete(e.code);
    const onBlur = () => walking.clear();
    window.addEventListener("keydown", onWalk);
    window.addEventListener("keyup", onStop);
    window.addEventListener("blur", onBlur);
    const walk = (dt: number) => {
      const move = new THREE.Vector3();
      walking.forEach((code) => move.add(new THREE.Vector3(...WALK[code])));
      if (!move.lengthSq()) return;
      const forward = rig.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
      const right = new THREE.Vector3().crossVectors(forward, rig.up);
      const step = right.multiplyScalar(move.x).addScaledVector(forward, move.z);
      step.y = move.y;
      step.multiplyScalar(dt * 1.5);
      rig.position.add(step);
      controls.target.add(step);
    };

    // Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const down = new THREE.Vector2();
    const visible = (o: THREE.Object3D | null): boolean => !o || (o.visible && visible(o.parent));
    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      let node: THREE.Object3D | null =
        raycaster.intersectObjects(clickable, true).find((h) => visible(h.object))?.object ?? null;
      while (node && !node.userData.section) node = node.parent;
      return {
        id: (node?.userData.section as SectionId | undefined) ?? null,
        sheet: node?.userData.sheet as number | undefined,
      };
    };
    const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
    // Buttons drawn onto the TV, the phone and the notepad.
    const screenHit = (): (() => void) | null => {
      const at = (mesh: THREE.Mesh | null) => (mesh ? raycaster.intersectObject(mesh, false)[0]?.uv : undefined);
      if (activeRef.current === "projects") {
        const uv = at(tvScreen);
        if (!uv) return null;
        const x = uv.x * TV_W;
        const y = (1 - uv.y) * TV_H;
        const count = PROJECTS.length;
        if (y >= 40 && y <= 104 && x >= 48 && x < 1232) return () => setChannel(Math.floor((x - 48) / (1184 / count)));
        if (y < 828 || y > 914) return null;
        const link = PROJECTS[channelRef.current].githubLink;
        if (!link) {
          return x < TV_W / 2
            ? () => setChannel((c) => (c + count - 1) % count)
            : () => setChannel((c) => (c + 1) % count);
        }
        if (x < 432) return () => setChannel((c) => (c + count - 1) % count);
        if (x > 848) return () => setChannel((c) => (c + 1) % count);
        return () => open(link);
      }
      if (activeRef.current === "contact") {
        const uv = at(phoneScreen);
        if (!uv) return null;
        const y = (1 - uv.y) * 1240 - 420;
        const row = Math.floor(y / 160);
        return y >= 0 && row < PHONE_LINKS.length ? () => open(PHONE_LINKS[row].url) : null;
      }
      if (activeRef.current === "about") {
        const uv = at(notepad);
        if (!uv) return null;
        const x = uv.x * 1080;
        const y = (1 - uv.y) * 720;
        if (y < 600 || y > 670) return null;
        if (x > 86 && x < 376) return () => open("/E-jay-Detera-Resume.pdf");
        if (x > 416 && x < 706) return () => setActive("contact");
      }
      return null;
    };
    const onMove = (e: PointerEvent) => {
      const { id } = pick(e);
      const clickableHere = id && (id !== activeRef.current || id === "experience" || id === "certificates");
      renderer.domElement.style.cursor = screenHit() || clickableHere ? "pointer" : "grab";
      setHovered(id);
    };
    // Fingers or mouse currently held down, for dragging and pinching.
    const touches = new Map<number, THREE.Vector2>();
    let moved = 0;
    const fromMiddle = (x: number, y: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      return [x - r.left - r.width / 2, y - r.top - r.height / 2] as const;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return; // right and middle drags only move the camera
      if (!touches.size) moved = 0;
      touches.set(e.pointerId, new THREE.Vector2(e.clientX, e.clientY));
      down.set(e.clientX, e.clientY);
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onDrag = (e: PointerEvent) => {
      const last = touches.get(e.pointerId);
      if (!last) return onMove(e);
      const next = new THREE.Vector2(e.clientX, e.clientY);
      const other = [...touches].find(([id]) => id !== e.pointerId)?.[1];
      if (!activeRef.current) {
        // OrbitControls moves the camera; this only tells a drag apart from a click.
        moved += other ? 100 : next.distanceTo(last);
        renderer.domElement.style.cursor = "grabbing";
      } else if (other) {
        moved = 100; // a pinch is never a click
        const middle = next.clone().add(other).multiplyScalar(0.5);
        zoomBy(next.distanceTo(other) / (last.distanceTo(other) || 1), ...fromMiddle(middle.x, middle.y));
      } else {
        moved += next.distanceTo(last);
        panRef.current = { x: panRef.current.x - (next.x - last.x), y: panRef.current.y - (next.y - last.y) };
        renderer.domElement.style.cursor = "grabbing";
      }
      touches.set(e.pointerId, next);
    };
    const onUp = (e: PointerEvent) => {
      if (!touches.delete(e.pointerId)) return;
      if (moved >= 8 || e.type === "pointercancel") return;
      const { id, sheet } = pick(e);
      const press = screenHit();
      const pages = id === "experience" || id === "certificates";
      if (press) press();
      else if (pages && activeRef.current === id && sheet !== undefined) {
        focusRef.current = focusRef.current === sheet ? null : sheet;
      } else setActive(id);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!activeRef.current) return; // OrbitControls handles the desk
      zoomBy(Math.exp(-e.deltaY * 0.0012), ...fromMiddle(e.clientX, e.clientY));
    };
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.addEventListener("pointermove", onDrag);
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointercancel", onUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov = w / h < 1.4 ? Math.min(80, 42 * (1.4 / (w / h)) ** 0.7) : 42;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    const viewer = new THREE.PerspectiveCamera();
    viewer.position.set(HOME[0], HOME[1], HOME[2]);
    viewer.lookAt(HOME[3], HOME[4], HOME[5]);
    const target = new THREE.Vector3();
    const facing = new THREE.Quaternion();
    let last = performance.now();
    let previous: SectionId | null = null;
    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let anyMoving = false;
      const current = activeRef.current;
      if (current !== previous) {
        if (current === "about" && !still) twistsLeft = 4;
        previous = current;
        shadowDirtyRef.current = true;
      }

      controls.enabled = !current;
      if (!current) {
        walk(dt);
        controls.update();
        keepInReach();
        wantPos.copy(rig.position);
        wantLook.copy(controls.target);
      } else {
        // Opened things are read head-on; closing returns to the angle you left.
        walking.clear();
        wantPos.set(HOME[0], HOME[1], HOME[2]);
        wantLook.set(HOME[3], HOME[4], HOME[5]);
      }
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const fit = (w: number, h: number, fill: number) => Math.max(h / (2 * tan * fill), w / (2 * tan * camera.aspect * 0.92));
      if (current === "projects" && screenSize.y > 0) {
        // Zoom on the screen plus its note. Tall screens crop the note.
        const extra = camera.aspect > 1.1 ? 0.32 : 0;
        const distance = fit(screenSize.x + extra, screenSize.y, 0.7);
        wantLook.copy(screenCenter);
        wantLook.x += extra / 2;
        wantLook.y -= screenSize.y * 0.05;
        wantPos.copy(wantLook).z += distance + screenSize.z / 2;
      }
      const ease = still ? 1 : 1 - Math.pow(current ? 0.02 : 0.001, dt);
      camera.position.lerp(wantPos, ease);
      lookAt.lerp(wantLook, ease);
      camera.lookAt(lookAt);

      // Zoom is a lens zoom, so it works the same on the desk and on whatever you are holding.
      const zoom = zoomRef.current;
      const width = host.clientWidth;
      const height = host.clientHeight;
      const maxX = (Math.max(0, zoom - 1) * width) / 2;
      const maxY = (Math.max(0, zoom - 1) * height) / 2;
      const pan = panRef.current;
      pan.x = THREE.MathUtils.clamp(pan.x, -maxX, maxX);
      pan.y = THREE.MathUtils.clamp(pan.y, -maxY, maxY);
      camera.zoom = zoom;
      camera.setViewOffset(width, height, pan.x, pan.y, width, height);

      // Folder cover swings open.
      const prevHinge = hinge.rotation.x;
      hinge.rotation.x = THREE.MathUtils.lerp(hinge.rotation.x, current === "experience" ? -2.5 : 0, ease);
      if (Math.abs(hinge.rotation.x - prevHinge) > 1e-4) anyMoving = true;

      for (const item of held) {
        const wanted = current === item.section;
        if (!wanted && item.t === 0) continue;
        const prevT = item.t;
        item.t = still
          ? wanted ? 1 + item.delay : 0
          : THREE.MathUtils.clamp(item.t + (wanted ? 1 : -1) * dt * 1.6, 0, 1 + item.delay);
        const raw = THREE.MathUtils.clamp(item.t - item.delay, 0, 1);
        const k = raw * raw * (3 - 2 * raw);
        const s = item.stage(camera.aspect, focusRef.current);
        const distance = fit(s.w, s.h, 0.8);
        target.set(s.x, s.y, -distance + s.lift).applyQuaternion(viewer.quaternion).add(viewer.position);
        facing.copy(viewer.quaternion);
        if (item.turn) facing.multiply(item.turn);
        const goal = item.home.pos.clone().lerp(target, k);
        goal.y += Math.sin(Math.PI * k) * 0.25;
        // Ease once it has arrived, so focusing a page glides.
        item.obj.position.lerp(goal, still || k < 1 ? 1 : ease);
        item.obj.quaternion.copy(item.home.quat).slerp(facing, k);
        const scale = THREE.MathUtils.lerp(item.home.scale, s.scale, k);
        item.obj.scale.setScalar(THREE.MathUtils.lerp(item.obj.scale.x, scale, k < 1 ? 1 : ease));
        item.obj.visible = !item.hideAtHome || raw > 0;
        if (item.obj === cube) item.obj.rotateY(still ? 0.6 * k : k * (now / 1600));
        if (item.t !== prevT || (item.obj === cube && k > 0)) anyMoving = true;
      }

      if (!twist && twistsLeft > 0 && cubies.length) {
        twistsLeft--;
        startTwist();
      }
      if (twist) {
        anyMoving = true;
        twist.angle = Math.min(Math.PI / 2, twist.angle + dt * 5);
        twist.pivot.rotation[twist.axis] = twist.angle;
        if (twist.angle >= Math.PI / 2) {
          const { pivot, parent } = twist;
          pivot.updateMatrixWorld(true);
          [...pivot.children].forEach((c) => parent.attach(c));
          parent.remove(pivot);
          twist = null;
        }
      }
      if (shadowDirtyRef.current || anyMoving) {
        renderer.shadowMap.needsUpdate = true;
        shadowDirtyRef.current = anyMoving;
      }
      renderer.render(scene, camera);
    };
    const startLoop = () => {
      if (disposed || document.hidden) return;
      last = performance.now();
      renderer.setAnimationLoop(renderLoop);
    };
    const onVisibility = () => {
      if (document.hidden) renderer.setAnimationLoop(null);
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    startLoop();

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onWalk);
      window.removeEventListener("keyup", onStop);
      window.removeEventListener("blur", onBlur);
      controls.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          (m as THREE.MeshStandardMaterial).map?.dispose();
          m.dispose();
        }
      });
      textures.forEach((texture) => texture.dispose());
      redrawTvRef.current = () => {};
      redrawNoteRef.current = () => {};
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [zoomBy]);

  const hint = SECTIONS.find((s) => s.id === hovered);
  const project = PROJECTS[channel];
  const step = (by: number) => setChannel((c) => (c + by + PROJECTS.length) % PROJECTS.length);
  const pill =
    "cursor-pointer rounded-full border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold";

  return (
    <main className="fixed inset-0 overflow-hidden bg-[var(--bg)]">
      <div ref={hostRef} className="absolute inset-0" />

      {(failed || progress < 1) && (
        <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-[var(--bg)]">
          <Image src="/EJ-LOGO.png" alt="E-jay Detera logo" width={120} height={120} priority className="animate-pulse" />
          {failed ? (
            <p className="text-sm">3D is not available on this device. Use the 2D site.</p>
          ) : (
            <>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-[var(--line)]">
                <div className="h-full bg-[var(--accent)] transition-[width]" style={{ width: `${progress * 100}%` }} />
              </div>
              <p className="text-sm text-[var(--text-muted)]">Setting up the desk…</p>
            </>
          )}
        </div>
      )}

      <Link href="/" className={`absolute left-4 top-4 z-20 ${pill}`}>
        ← Back to 2D
      </Link>
      <button type="button" className={`absolute right-4 top-4 ${pill}`} onClick={() => setActive("credits")}>
        Model credits
      </button>

      {/* Keyboard and screen reader access to the objects. Visible only while focused. */}
      <div className="absolute inset-x-0 top-16 flex justify-center">
        <nav aria-label="Desk sections" className="sr-only focus-within:not-sr-only">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className={`${pill} m-1`} onClick={() => setActive(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
        {active ? (
          <button type="button" className={`pointer-events-auto ${pill}`} onClick={() => setActive(null)}>
            ← Back to desk
          </button>
        ) : (
          <p className="rounded-full bg-black/60 px-4 py-2 text-sm">
            {hint ? `${hint.object}: ${hint.label}` : "Click to open. Drag to rotate, scroll to fly in, right-drag or WASD to move."}
          </p>
        )}
      </div>

      <div className="sr-only" aria-live="polite">
        {active === "projects" && `${project.title}. ${project.subtitle}. ${project.description}`}
        {active === "about" && BIO}
        {active === "skills" && SKILL_GROUPS.map((g) => `${g.title}: ${g.skills.join(", ")}.`).join(" ")}
        {active === "certificates" && CERTIFICATES.map((c) => `${c.title}, ${c.issuer}, ${c.year}.`).join(" ")}
        {active === "experience" && MILESTONES.map((m) => `${m.role}, ${m.organization}, ${m.period}.`).join(" ")}
      </div>

      {active === "projects" && (
        // The TV text is too small to tap or read on a phone.
        <div className="absolute inset-x-3 bottom-16 max-h-[30vh] overflow-y-auto rounded-xl bg-[var(--bg-raised)] p-3 text-sm sm:hidden">
          <strong>{project.title}</strong>
          <p>{project.description}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={pill} onClick={() => step(-1)}>◀ Prev</button>
            {project.githubLink && (
              <a className={pill} href={project.githubLink} target="_blank" rel="noreferrer">View code ↗</a>
            )}
            {project.liveLink && (
              <a className={pill} href={project.liveLink} target="_blank" rel="noreferrer">Live ↗</a>
            )}
            <button type="button" className={pill} onClick={() => step(1)}>Next ▶</button>
          </div>
        </div>
      )}

      {active === "credits" && (
        <aside
          data-lenis-prevent
          aria-label="Model credits"
          className="absolute inset-x-3 bottom-16 top-1/2 overflow-y-auto rounded-xl border border-[var(--line-strong)] bg-[var(--bg-raised)] p-5 text-sm sm:inset-x-auto sm:right-4 sm:top-16 sm:w-[340px]"
        >
          <h1 className="mb-4 text-xl font-bold text-[var(--accent)]">Model credits</h1>
          <ul className="space-y-2">
            {CREDITS.map(([title, author, slug]) => (
              <li key={slug}>
                <a className="text-[var(--accent)] underline" href={`https://sketchfab.com/3d-models/${slug}`} target="_blank" rel="noreferrer">
                  {title}
                </a>{" "}
                by {author}
              </li>
            ))}
            <li>
              All under{" "}
              <a className="text-[var(--accent)] underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                CC BY 4.0
              </a>
              . Models were resized and some materials changed.
            </li>
          </ul>
        </aside>
      )}

      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2">
        {!active && (
          <button type="button" className={pill} onClick={() => resetRef.current()}>Reset view</button>
        )}
        <button type="button" aria-label="Zoom in" className={pill} onClick={() => zoomBy(1.3)}>+</button>
        <button type="button" aria-label="Zoom out" className={pill} onClick={() => zoomBy(0.77)}>−</button>
      </div>
    </main>
  );
}

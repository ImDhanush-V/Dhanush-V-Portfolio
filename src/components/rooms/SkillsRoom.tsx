"use client";

import { Edges, Text } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ArrowRight, List, Play, RotateCw, SlidersHorizontal, X } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useStoryStore } from "@/src/animation/storyStore";
import { createMangaRevealMaterial } from "@/src/components/itom-anime/corridor/MangaInkShader";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { SKILL_GROUPS } from "@/src/data/techStack";

interface StudioSkillNode {
  id: string;
  title: string;
  category: string;
  rank: "S" | "A";
  device: "monitor" | "tv" | "phone";
  accent: string;
  metric: string;
  codeSnippet: string;
  summary: string;
  tools: string[];
  labKind: "montecarlo" | "mcq" | "loadtest" | "code";
}

const STUDIO_MODULES: StudioSkillNode[] = [
  {
    id: "python-fastapi",
    title: "PYTHON & FASTAPI",
    category: "Core Backend · APIs",
    rank: "S",
    device: "monitor",
    accent: "#E63946",
    metric: "15+ HRS/WK RECLAIMED",
    codeSnippet: "POST /v1/optimize -> 200 OK",
    summary: "Built decoupled FastAPI & Flask APIs for SIP-Wise and ChefNet, plus Python automation saving 15+ hrs/week.",
    tools: ["Python 3.12", "FastAPI", "Flask REST", "Pydantic"],
    labKind: "code",
  },
  {
    id: "gemini-ai",
    title: "GEMINI 2.5 FLASH AI",
    category: "Applied Multimodal AI",
    rank: "S",
    device: "tv",
    accent: "#FF6A2B",
    metric: "LIVE VISION + RECIPES",
    codeSnippet: '{ dish: "Masala Dosa", kcal: 280 }',
    summary: "Structured multimodal image classification, nutrition breakdown & custom recipe inference powering ChefNet AI.",
    tools: ["Gemini 2.5 Flash", "Prompt Chains", "Firebase Auth", "Render"],
    labKind: "code",
  },
  {
    id: "sql-analytics",
    title: "SQL & BI PIPELINES",
    category: "MSc Data Analytics",
    rank: "S",
    device: "monitor",
    accent: "#3A86FF",
    metric: "12+ METRICS · 3 DASHBOARDS",
    codeSnippet: "SELECT cohort, AVG(score) FROM sjmc...",
    summary: "Cohort SQL extraction pipelines feeding 3 administrative dashboards tracking 150+ medical students at SJMC.",
    tools: ["PostgreSQL / MySQL", "Cairn EDA", "SPSS", "Pandas"],
    labKind: "mcq",
  },
  {
    id: "mcq-psychometrics",
    title: "GENMCQ AI EDTECH",
    category: "Clinical Assessment",
    rank: "S",
    device: "monitor",
    accent: "#E63946",
    metric: "ZERO UPLOAD · BROWSER",
    codeSnippet: "difficulty_p = 0.54 | optimal",
    summary: "Browser psychometric suite parsing faculty Excel exam workbooks step by step for item difficulty & reliability.",
    tools: ["JavaScript", "SheetJS", "Psychometrics", "Netlify"],
    labKind: "mcq",
  },
  {
    id: "playwright-k6",
    title: "PLAYWRIGHT & K6 LOAD",
    category: "Test & E2E Automation",
    rank: "A",
    device: "phone",
    accent: "#2D9C6F",
    metric: "150+ VUs · -40% EFFORT",
    codeSnippet: "k6 run --vus 150 --duration 60s",
    summary: "Automated Open edX + 500+ ABHA healthcare forms and stress-tested 150+ concurrent users prior to clinical release.",
    tools: ["Playwright", "K6", "Postman", "CI Regression"],
    labKind: "loadtest",
  },
  {
    id: "scipy-quant",
    title: "SCIPY & MONTE CARLO",
    category: "Quantitative Modeling",
    rank: "S",
    device: "tv",
    accent: "#FFB703",
    metric: "1,000+ RETURN PATHS",
    codeSnippet: "sharpe = 0.92 · num_paths = 1000",
    summary: "Markowitz mean-variance portfolio optimizer paired with 1,000+ Monte Carlo NumPy return simulations in SIP-Wise.",
    tools: ["NumPy", "SciPy", "Scikit-learn", "TensorFlow"],
    labKind: "montecarlo",
  },
  {
    id: "threejs-r3f",
    title: "THREE.JS, R3F & GSAP",
    category: "3D Web & Shaders",
    rank: "A",
    device: "monitor",
    accent: "#3A86FF",
    metric: "60 FPS · GLSL INK",
    codeSnippet: "gl_FragColor = mix(ink, color, uP);",
    summary: "Custom GLSL manga ink shaders, infinite doorway geometry, ScrollTrigger bends & interactive 3D rooms.",
    tools: ["Three.js", "React Three Fiber", "GSAP ScrollTrigger", "Lenis"],
    labKind: "code",
  },
  {
    id: "smog-dog-iot",
    title: "ARDUINO & IOT TELEMETRY",
    category: "Embedded Hardware ML",
    rank: "A",
    device: "phone",
    accent: "#2D9C6F",
    metric: "95.0% PM2.5 ACCURACY",
    codeSnippet: "ppm_co = 4.2 · pm25 = 18.4",
    summary: "Calibrated SMOG Dog hardware environmental node streaming PM2.5 and CO telemetry live into ThingSpeak.",
    tools: ["Arduino C++", "Sensors", "ThingSpeak", "Signal Calibration"],
    labKind: "loadtest",
  },
];

// ITOM Studio Cylinder Constants (from StudioRoom.jsx)
const TOWER_RADIUS = 2.35;
const MONITORS_PER_RING = 4;
const VERTICAL_SPACING = 2.55;
const BASE_FALL_SPEED = 0.3;
const BASE_AUTO_ROTATE = 0.14;
const DRAG_SENSITIVITY = 0.008;
const FRICTION = 0.975;
const SCROLL_SENSITIVITY = 0.0045;
const SPEED_DECAY = 0.985;
const TOWER_Y_START = -3.4;
const TOWER_Z_START = -8.4;

const CODE_SYMBOLS = ["{/}", "</>", "{ }", "=>", "//", "01", "&&", "0101", "->", "x"];

function FloatingCodeParticles({
  towerRotationRef,
  fallOffsetRef,
}: {
  towerRotationRef: React.MutableRefObject<number>;
  fallOffsetRef: React.MutableRefObject<number>;
}) {
  const meshRefs = useRef<(THREE.Object3D | null)[]>([]);
  const lastRotRef = useRef(0);

  const particles = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        text: CODE_SYMBOLS[i % CODE_SYMBOLS.length],
        size: 0.28 + (i % 4) * 0.12,
        x: ((i * 37) % 44) - 22,
        y: ((i * 19) % 24) - 12,
        z: -4.5 - (i % 5) * 1.1,
        speed: 0.12 + (i % 4) * 0.04,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.1 + (i % 3) * 0.08),
        parallax: 0.35 + (i % 5) * 0.12,
        rot0: i * 0.7,
      })),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const rotDelta = towerRotationRef.current - lastRotRef.current;
    lastRotRef.current = towerRotationRef.current;
    const fallVel = fallOffsetRef.current;

    particles.forEach((p, idx) => {
      const obj = meshRefs.current[idx];
      if (!obj) return;
      p.y += (p.speed + Math.max(-2, Math.min(2, fallVel)) * 0.2) * dt;
      if (p.y > 13) p.y -= 26;
      if (p.y < -13) p.y += 26;

      p.x -= rotDelta * p.parallax * 3.2;
      if (p.x > 24) p.x -= 48;
      if (p.x < -24) p.x += 48;

      p.rot0 += p.rotSpeed * dt;
      obj.position.set(p.x, p.y, p.z);
      obj.rotation.z = p.rot0;
    });
  });

  return (
    <group>
      {particles.map((p, idx) => (
        <Text
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el as unknown as THREE.Object3D;
          }}
          position={[p.x, p.y, p.z]}
          font="./fonts/Anton-Regular.ttf"
          fontSize={p.size}
          color="#0D0E12"
          fillOpacity={0.14}
          anchorX="center"
          anchorY="middle"
        >
          {p.text}
        </Text>
      ))}
    </group>
  );
}

function buildSkillScreenTexture(spec: StudioSkillNode): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich Manga Anime Studio Screen Artwork
    const grad = ctx.createLinearGradient(0, 0, 512, 340);
    grad.addColorStop(0, "#12141C");
    grad.addColorStop(1, "#1D2233");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 340);

    // Subtle Halftone Dots top-right
    ctx.fillStyle = `${spec.accent}35`;
    for (let gx = 320; gx < 500; gx += 18) {
      for (let gy = 20; gy < 160; gy += 18) {
        ctx.beginPath();
        ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Accent bar + Rank pill
    ctx.fillStyle = spec.accent;
    ctx.fillRect(28, 28, 128, 34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`RANK ${spec.rank} · SKILL`, 38, 51);

    // Big Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(spec.title, 28, 118);

    // Category
    ctx.fillStyle = "#B5BDCE";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(spec.category.toUpperCase(), 28, 152);

    // Code block strip
    ctx.fillStyle = "#090A0F";
    ctx.fillRect(28, 184, 456, 62);
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 184, 456, 62);
    ctx.fillStyle = "#DCE4CC";
    ctx.font = "bold 18px monospace";
    ctx.fillText(`> ${spec.codeSnippet}`, 44, 222);

    // Footer metric
    ctx.fillStyle = spec.accent;
    ctx.font = "bold 20px monospace";
    ctx.fillText(spec.metric, 28, 294);
    ctx.fillStyle = "#FFFFFF88";
    ctx.font = "bold 14px monospace";
    ctx.fillText("CLICK TO INSPECT ->", 316, 294);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PositionedMonitor extends StudioSkillNode {
  instanceIndex: number;
  x: number;
  z: number;
  baseY: number;
  rot: number;
  angle: number;
  width: number;
  height: number;
  depth: number;
}

function MonitorNode({
  item,
  screenMat,
  meshRef,
  isSelected,
  onSelect,
  disabled,
}: {
  item: PositionedMonitor;
  screenMat: THREE.ShaderMaterial;
  meshRef: (el: THREE.Group | null) => void;
  isSelected: boolean;
  onSelect: (item: PositionedMonitor) => void;
  disabled: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    gsap.to(screenMat.uniforms.uProgress, {
      value: hovered || isSelected ? 1.0 : 0.0,
      duration: hovered ? 0.65 : 0.45,
      ease: "power2.out",
      overwrite: true,
    });
  }, [hovered, isSelected, screenMat]);

  return (
    <group
      ref={meshRef}
      position={[item.x, item.baseY, item.z]}
      rotation={[0, item.rot, 0]}
      onPointerOver={(e) => {
        if (disabled) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerUp={(e) => {
        if (disabled) return;
        e.stopPropagation();
        onSelect(item);
      }}
    >
      {/* Manga Ink Chassis Box */}
      <mesh frustumCulled={false}>
        <boxGeometry args={[item.width, item.height, item.depth]} />
        <meshBasicMaterial color={hovered || isSelected ? "#181A22" : "#FFFFFF"} />
        <Edges color={hovered || isSelected ? item.accent : "#0D0E12"} lineWidth={2.0} />
      </mesh>

      {/* Screen Plane facing local +Z (B&W Manga -> Color reveal on hover) */}
      <mesh position={[0, 0, item.depth / 2 + 0.012]} material={screenMat} frustumCulled={false}>
        <planeGeometry args={[item.width - 0.14, item.height - 0.14]} />
      </mesh>
    </group>
  );
}

function StudioTowerScene({
  selectedMonitor,
  onSelectMonitor,
  onTowerReady,
}: {
  selectedMonitor: PositionedMonitor | null;
  onSelectMonitor: (m: PositionedMonitor | null) => void;
  onTowerReady: () => void;
}) {
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const towerRef = useRef<THREE.Group>(null);
  const monitorRefs = useRef<(THREE.Group | null)[]>([]);
  const monitorOffsets = useRef<number[]>([]);

  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const rotationVelocityRef = useRef(0);
  const autoRotRef = useRef(BASE_AUTO_ROTATE);
  const fallSpeedRef = useRef(BASE_FALL_SPEED);
  const [isAnimating, setIsAnimating] = useState(false);
  const isAnimatingRef = useRef(false);
  const savedCamRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const particleTowerRotation = useRef(0);
  const particleFallOffset = useRef(0);

  const isMobile = size.width < 768;
  const towerRadius = isMobile ? 1.6 : size.width < 1024 ? 1.95 : TOWER_RADIUS;

  useEffect(() => {
    onTowerReady();
  }, [onTowerReady]);

  // Build crisp shared material map per unique Studio module (zero per-monitor canvas churn)
  const moduleMaterials = useMemo(() => {
    const map: Record<string, THREE.ShaderMaterial> = {};
    STUDIO_MODULES.forEach((m) => {
      const tex = buildSkillScreenTexture(m);
      map[m.id] = createMangaRevealMaterial({ map: tex, accent: m.accent });
    });
    return map;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(moduleMaterials).forEach((m) => {
        (m.uniforms.uMap.value as THREE.Texture)?.dispose();
        m.dispose();
      });
    };
  }, [moduleMaterials]);

  // Build 20-monitor cylindrical tower (`5 rings x 4 devices/ring` staggered alternate angles)
  const { items: monitors, totalHeight } = useMemo(() => {
    const list: PositionedMonitor[] = [];
    const totalCount = 20;
    const rings = Math.ceil(totalCount / MONITORS_PER_RING);
    let idx = 0;

    for (let ring = 0; ring < rings; ring++) {
      const step = (Math.PI * 2) / MONITORS_PER_RING;
      const offset = ring % 2 === 0 ? 0 : step / 2;
      for (let i = 0; i < MONITORS_PER_RING && idx < totalCount; i++) {
        const base = STUDIO_MODULES[(idx * 3) % STUDIO_MODULES.length];
        const angle = i * step + offset;
        const x = Math.cos(angle) * towerRadius;
        const z = Math.sin(angle) * towerRadius;
        const baseY = ring * VERTICAL_SPACING + (Math.sin(idx * 1.7) + Math.cos(idx * 2.3)) * 0.35;
        const dims =
          base.device === "tv"
            ? { w: 1.58, h: 1.15, d: 0.7 }
            : base.device === "phone"
              ? { w: 0.85, h: 1.25, d: 0.14 }
              : { w: 1.65, h: 1.05, d: 0.18 };

        list.push({
          ...base,
          instanceIndex: idx,
          x,
          z,
          baseY,
          angle,
          rot: -angle + Math.PI / 2,
          width: dims.w,
          height: dims.h,
          depth: dims.d,
        });
        idx++;
      }
    }
    const ys = list.map((m) => m.baseY);
    const totalH = Math.max(VERTICAL_SPACING * 4, Math.max(...ys) - Math.min(...ys) + VERTICAL_SPACING);
    return { items: list, totalHeight: totalH };
  }, [towerRadius]);

  useEffect(() => {
    monitorOffsets.current = monitors.map(() => 0);
  }, [monitors]);

  // Pointer & Wheel drag physics (identical to ITOM StudioRoom)
  const onPointerDown = (e: { clientX?: number; clientY?: number; stopPropagation?: () => void }) => {
    if (isAnimatingRef.current || selectedMonitor) return;
    e.stopPropagation?.();
    isDraggingRef.current = true;
    lastXRef.current = e.clientX ?? 0;
    lastYRef.current = e.clientY ?? 0;
    dragDistanceRef.current = 0;
    rotationVelocityRef.current = 0;
    document.body.style.cursor = "grabbing";
  };

  useEffect(() => {
    const onMove = (e: PointerEvent | TouchEvent) => {
      if (!isDraggingRef.current || !towerRef.current || isAnimatingRef.current) return;
      const cx = "clientX" in e ? e.clientX : e.touches?.[0]?.clientX;
      const cy = "clientY" in e ? e.clientY : e.touches?.[0]?.clientY;
      if (cx === undefined || cy === undefined) return;
      const dx = cx - lastXRef.current;
      const dy = cy - lastYRef.current;
      lastXRef.current = cx;
      lastYRef.current = cy;
      dragDistanceRef.current += Math.abs(dx) + Math.abs(dy);
      if (Math.abs(dx) > 1) autoRotRef.current = Math.sign(dx) * BASE_AUTO_ROTATE;
      rotationVelocityRef.current = dx * DRAG_SENSITIVITY;
      towerRef.current.rotation.y += rotationVelocityRef.current;
      fallSpeedRef.current += dy * 0.005;
    };
    const onUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = "auto";
    };
    const onWheel = (e: WheelEvent) => {
      if (selectedMonitor) return;
      fallSpeedRef.current += e.deltaY * SCROLL_SENSITIVITY;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("wheel", onWheel);
    };
  }, [selectedMonitor]);

  // Shortest-path cylinder spin + Camera zoom in on clicked monitor
  const handleSelectMonitor = useCallback(
    (item: PositionedMonitor) => {
      if (dragDistanceRef.current > 8 || isAnimatingRef.current || !towerRef.current) return;
      isAnimatingRef.current = true;
      setIsAnimating(true);
      rotationVelocityRef.current = 0;

      // Normalize angular delta so tower rotates shortest direction to face camera (+Z)
      let targetRot = -item.rot;
      let currRot = towerRef.current.rotation.y % (Math.PI * 2);
      if (currRot < 0) currRot += Math.PI * 2;
      while (targetRot < 0) targetRot += Math.PI * 2;
      targetRot %= Math.PI * 2;
      let delta = targetRot - currRot;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;

      const finalRotation = towerRef.current.rotation.y + delta;

      gsap.to(towerRef.current.rotation, {
        y: finalRotation,
        duration: 0.75,
        ease: "power2.inOut",
        onComplete: () => {
          if (!savedCamRef.current) {
            savedCamRef.current = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
          }
          const currentMonitorY = item.baseY + (monitorOffsets.current[item.instanceIndex] ?? 0);
          const worldY = -1.2 + TOWER_Y_START + currentMonitorY;
          const targetZ = TOWER_Z_START + towerRadius + (isMobile ? 2.5 : 3.2);
          const targetX = isMobile ? 0 : 0.85;

          gsap.to(camera.position, {
            x: targetX,
            y: worldY,
            z: targetZ,
            duration: 0.5,
            ease: "power2.inOut",
            onComplete: () => {
              isAnimatingRef.current = false;
              setIsAnimating(false);
              onSelectMonitor(item);
            },
          });
        },
      });
    },
    [camera, isMobile, onSelectMonitor, towerRadius]
  );

  // Return camera cleanly when dossier closes
  useEffect(() => {
    if (selectedMonitor !== null || !savedCamRef.current || isAnimatingRef.current) return;
    const saved = savedCamRef.current;
    isAnimatingRef.current = true;
    const timer = window.setTimeout(() => setIsAnimating(true), 0);
    gsap.to(camera.position, {
      x: saved.x,
      y: saved.y,
      z: saved.z,
      duration: 0.72,
      ease: "power2.inOut",
      onComplete: () => {
        window.clearTimeout(timer);
        savedCamRef.current = null;
        isAnimatingRef.current = false;
        setIsAnimating(false);
      },
    });
  }, [camera, selectedMonitor]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!towerRef.current) return;

    if (!isDraggingRef.current && !isAnimatingRef.current && !selectedMonitor) {
      towerRef.current.rotation.y += autoRotRef.current * dt + rotationVelocityRef.current;
      rotationVelocityRef.current *= FRICTION;

      const driftTarget = fallSpeedRef.current >= 0 ? BASE_FALL_SPEED : -BASE_FALL_SPEED;
      fallSpeedRef.current = THREE.MathUtils.lerp(fallSpeedRef.current, driftTarget, 1.0 - SPEED_DECAY);

      monitors.forEach((m, idx) => {
        monitorOffsets.current[idx] -= fallSpeedRef.current * dt;
        const currY = m.baseY + monitorOffsets.current[idx];
        if (currY < -3 && fallSpeedRef.current > 0) {
          monitorOffsets.current[idx] += totalHeight;
        } else if (currY > totalHeight - 3 && fallSpeedRef.current < 0) {
          monitorOffsets.current[idx] -= totalHeight;
        }
        const mesh = monitorRefs.current[idx];
        if (mesh) mesh.position.y = m.baseY + monitorOffsets.current[idx];
      });

      particleTowerRotation.current = towerRef.current.rotation.y;
      particleFallOffset.current = fallSpeedRef.current;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.2, 0]}>
      <group ref={towerRef} position={[0, TOWER_Y_START, TOWER_Z_START]} onPointerDown={onPointerDown}>
        <mesh visible={false}>
          <cylinderGeometry args={[towerRadius + 0.6, towerRadius + 0.6, 16, 16]} />
          <meshBasicMaterial />
        </mesh>

        {monitors.map((item, idx) => (
          <MonitorNode
            key={`${item.id}-${idx}`}
            item={item}
            screenMat={moduleMaterials[item.id]}
            meshRef={(el) => {
              monitorRefs.current[idx] = el;
            }}
            isSelected={selectedMonitor?.instanceIndex === idx}
            onSelect={handleSelectMonitor}
            disabled={isAnimating}
          />
        ))}
      </group>

      <FloatingCodeParticles towerRotationRef={particleTowerRotation} fallOffsetRef={particleFallOffset} />
    </group>
  );
}

function InteractiveDossierLab({ kind }: { kind: StudioSkillNode["labKind"] }) {
  const [bars, setBars] = useState([38, 66, 52, 92, 74, 88]);
  const [pVal, setPVal] = useState(52);
  const [pingState, setPingState] = useState<"idle" | "done">("idle");

  if (kind === "montecarlo") {
    return (
      <div className="mt-4 border-2 border-[#0D0E12] bg-[#FAF9F5] p-3">
        <div className="flex items-end justify-between">
          <div className="flex h-7 items-end gap-1">
            {bars.map((v, i) => (
              <span key={i} style={{ height: `${Math.max(8, Math.round(v * 0.28))}px` }} className="w-2 bg-[#0D0E12]" />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBars((b) => b.map((n, i) => 25 + ((n * 19 + i * 21) % 70)))}
            className="inline-flex cursor-pointer items-center gap-1 bg-[#DCE4CC] px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
          >
            <RotateCw className="h-3 w-3" /> Re-run 1,000 Paths
          </button>
        </div>
      </div>
    );
  }
  if (kind === "mcq") {
    return (
      <div className="mt-4 border-2 border-[#0D0E12] bg-[#FAF9F5] p-3">
        <div className="flex justify-between font-mono text-[10px] font-bold">
          <span className="inline-flex items-center gap-1">
            <SlidersHorizontal className="h-3 w-3" /> p = {(pVal / 100).toFixed(2)}
          </span>
          <span className={pVal <= 70 && pVal >= 30 ? "text-[#1A6B4A]" : "text-[#E63946]"}>
            {pVal < 30 ? "TOO HARD" : pVal <= 70 ? "OPTIMAL ITEM" : "TOO EASY"}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={90}
          value={pVal}
          onChange={(e) => setPVal(Number(e.target.value))}
          className="mt-2 h-1.5 w-full cursor-pointer accent-[#0D0E12]"
        />
      </div>
    );
  }
  if (kind === "loadtest") {
    return (
      <div className="mt-4 flex items-center justify-between border-2 border-[#0D0E12] bg-[#FAF9F5] p-3 font-mono text-[10px] font-bold">
        <span>{pingState === "done" ? "150 VUs PASS · 39ms p95" : "K6 150 CONCURRENT VUs"}</span>
        <button
          type="button"
          onClick={() => setPingState("done")}
          className="inline-flex cursor-pointer items-center gap-1 bg-[#0D0E12] px-2.5 py-1 text-white"
        >
          <Play className="h-2.5 w-2.5" /> Test
        </button>
      </div>
    );
  }
  return null;
}

/**
 * Exact ITOM Dev Portfolio Studio Room (3D Rotating & Vertically Cascading Cylinder of Floating Monitors)
 * adapted seamlessly into Dhanush V.'s Manga Anime Skills & Capabilities showcase.
 */
export default function SkillsRoom() {
  const { exitRoom, triggerDoorTransition } = useItomScene();
  const liteMode = useStoryStore((s) => s.liteMode);
  const [selectedMonitor, setSelectedMonitor] = useState<PositionedMonitor | null>(null);
  const [showListDrawer, setShowListDrawer] = useState(false);

  return (
    <div
      className="relative flex min-h-[calc(100vh-58px)] w-full flex-col overflow-x-hidden bg-[#FAF8F4] text-[#0D0E12] md:h-[calc(100vh-58px)] md:overflow-hidden"
      style={{ fontFamily: "var(--font-manrope), system-ui, sans-serif" }}
    >
      {/* Mobile-First Clean Scrollable Manga Skills Grid (< 768px — zero 3D cylinder overlap!) */}
      <div className="px-4 pt-5 pb-14 md:hidden">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#E63946] uppercase">
          03 // THE STUDIO · POWER TOWER
        </p>
        <h1 className="font-anton mt-1 text-4xl leading-none text-[#0D0E12] uppercase">
          Skills &amp; Arsenal
        </h1>
        <p className="mt-2 text-xs font-medium text-[#333333]">
          Tap any skill card to inspect code snippets &amp; live mini demos.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playClick());
              setShowListDrawer(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase shadow-[3px_3px_0_#0D0E12]"
          >
            <List className="h-3.5 w-3.5" />
            <span>Full Skills Sheet</span>
          </button>
          <button
            type="button"
            onClick={() => triggerDoorTransition("contact", { fromMenu: true })}
            className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-[#0D0E12] px-3 py-2 font-mono text-[10px] font-bold text-white uppercase shadow-[3px_3px_0_#E63946]"
          >
            <span>Next: Letter</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {STUDIO_MODULES.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
                setSelectedMonitor({
                  ...mod,
                  instanceIndex: idx,
                  x: 0,
                  z: 0,
                  baseY: 0,
                  rot: 0,
                  angle: 0,
                  width: 1,
                  height: 1,
                  depth: 1,
                });
              }}
              className="manga-panel flex cursor-pointer flex-col justify-between bg-white p-4 text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ backgroundColor: mod.accent }}
                  className="px-2 py-0.5 font-mono text-[9px] font-bold text-white uppercase"
                >
                  RANK {mod.rank}
                </span>
                <span className="font-mono text-[9px] font-bold text-[#666666] uppercase">
                  {mod.category}
                </span>
              </div>
              <h2 className="font-anton mt-2.5 text-xl text-[#0D0E12] uppercase">{mod.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#222222]">{mod.summary}</p>
              <p className="mt-2.5 font-mono text-[10px] font-bold text-[#D92D43] uppercase">
                {mod.metric} →
              </p>
            </button>
          ))}
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={exitRoom}
            className="cursor-pointer text-xs font-semibold text-[#333333] underline-offset-4 hover:underline"
          >
            ← Back to 3D Manga Hallway
          </button>
        </div>
      </div>

      {/* Desktop/Tablet Full-Viewport 3D Rotating Tower Canvas (>= 768px) */}
      <div className="hidden h-full w-full md:block">
      <Canvas
        dpr={[1, liteMode ? 1.25 : 1.5]}
        camera={{ position: [0, 0, 0], fov: 52 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        className="h-full w-full"
      >
        <color attach="background" args={["#FAF8F4"]} />
        <Suspense fallback={null}>
          <StudioTowerScene
            selectedMonitor={selectedMonitor}
            onSelectMonitor={(m) => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
              setSelectedMonitor(m);
            }}
            onTowerReady={() => {}}
          />
        </Suspense>
      </Canvas>

      {/* Top-Left HUD Title & Instructions (ITOM Studio Style) */}
      <div className="pointer-events-none absolute top-5 left-5 z-20 max-w-sm sm:top-7 sm:left-8">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#E63946] uppercase">
          03 // THE STUDIO · POWER TOWER
        </p>
        <h1 className="mt-1 text-3xl font-normal tracking-[-0.03em] text-[#0D0E12] sm:text-5xl">
          Skills &amp; Arsenal
        </h1>
        <p className="mt-1.5 text-xs font-medium text-[#333333]">
          Drag horizontally to rotate tower · Scroll to cascade · Click any monitor to inspect.
        </p>
      </div>

      {/* Top-Right Sheet Toggle & Next Door */}
      <div className="absolute top-5 right-5 z-20 flex flex-wrap gap-2 sm:top-7 sm:right-8">
        <button
          type="button"
          onClick={() => setShowListDrawer((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-white px-3.5 py-2 font-mono text-[11px] font-bold uppercase shadow-[3px_3px_0_#0D0E12] transition hover:bg-[#DCE4CC]"
        >
          <List className="h-3.5 w-3.5" />
          <span>{showListDrawer ? "Close Matrix" : "Full Skills Sheet"}</span>
        </button>
        <button
          type="button"
          onClick={() => triggerDoorTransition("contact", { fromMenu: true })}
          className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-[#0D0E12] px-3.5 py-2 font-mono text-[11px] font-bold text-white uppercase shadow-[3px_3px_0_#E63946] transition hover:bg-[#E63946]"
        >
          <span>Next: Letter</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Return Bar */}
      <div className="pointer-events-auto absolute bottom-4 left-5 z-20 flex items-center gap-4 text-xs font-medium text-[#333333] sm:bottom-6 sm:left-8">
        <button type="button" onClick={exitRoom} className="cursor-pointer underline-offset-4 hover:text-[#0D0E12] hover:underline">
          ← Back to 3D Manga Hallway
        </button>
      </div>
      </div>

      {/* Selected Monitor Zoomed Dossier Overlay (Shared Mobile + Desktop) */}
      {selectedMonitor && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md items-center p-4 sm:p-8"
        >
          <div className="max-h-[90vh] w-full overflow-y-auto border-2 border-[#0D0E12] bg-white p-6 shadow-[10px_10px_0_#0D0E12]">
            <div className="flex items-center justify-between border-b-2 border-[#0D0E12]/15 pb-3">
              <span
                style={{ backgroundColor: selectedMonitor.accent }}
                className="px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] text-white uppercase"
              >
                RANK {selectedMonitor.rank} · {selectedMonitor.category}
              </span>
              <button
                type="button"
                onClick={() => setSelectedMonitor(null)}
                aria-label="Return to rotating tower"
                className="flex h-8 w-8 cursor-pointer items-center justify-center border-2 border-[#0D0E12] bg-white text-[#0D0E12] transition hover:bg-[#0D0E12] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-4 text-3xl font-normal tracking-[-0.025em] text-[#0D0E12]">
              {selectedMonitor.title}
            </h2>
            <p className="mt-1 font-mono text-xs font-bold text-[#E63946]">{selectedMonitor.metric}</p>
            <p className="mt-3 text-sm leading-relaxed font-medium text-[#222222]">
              {selectedMonitor.summary}
            </p>

            <InteractiveDossierLab kind={selectedMonitor.labKind} />

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedMonitor.tools.map((t) => (
                <span
                  key={t}
                  className="border border-[#0D0E12]/30 bg-[#FAF9F5] px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                >
                  {t}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedMonitor(null)}
              className="mt-5 w-full cursor-pointer border-2 border-[#0D0E12] bg-[#0D0E12] py-2.5 font-mono text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-[#E63946]"
            >
              Return to Skills
            </button>
          </div>
        </div>
      )}

      {/* Optional 2D Resume Skills Matrix Drawer (accessible & mobile friendly) */}
      {showListDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-45 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowListDrawer(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-4xl overflow-y-auto border-2 border-[#0D0E12] bg-white p-6 shadow-[12px_12px_0_#0D0E12] sm:p-8"
          >
            <div className="flex items-center justify-between border-b-2 border-[#0D0E12] pb-4">
              <h2 className="text-2xl font-medium tracking-[-0.02em]">Technical Stack Matrix</h2>
              <button
                type="button"
                onClick={() => setShowListDrawer(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center border-2 border-[#0D0E12]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_GROUPS.map((g) => (
                <div key={g.id} className="border-2 border-[#0D0E12] bg-[#FAF9F5] p-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E63946] uppercase">
                    {g.category}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed font-medium text-[#111111]">
                    {g.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { ArrowDown, CheckCircle2, Play, RotateCcw, Trophy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";

interface JourneyStage {
  id: string;
  num: string;
  label: string;
  title: string;
  meta: string;
  story: string;
  accent: string;
}

const JOURNEY_STAGES: JourneyStage[] = [
  {
    id: "schooling",
    num: "01",
    label: "Schooling",
    title: "AVS Convent High School",
    meta: "Foundations · Mathematics · Sports",
    story: "Where discipline started at AVS Convent High School — competitive sports, maths puzzles, and realizing software could solve real problems.",
    accent: "#0D0E12",
  },
  {
    id: "college",
    num: "02",
    label: "College",
    title: "CHRIST University, Bengaluru",
    meta: "BSc CS, Math & Electronics → MSc Data Analytics",
    story: "Grounded in computer science, mathematics, and electronics, now deepening into statistical modeling, ETL workflows, and machine learning.",
    accent: "#3A86FF",
  },
  {
    id: "work",
    num: "03",
    label: "Work",
    title: "St. John's Medical College",
    meta: "Technical Coordinator & Developer · July 1, 2024 – Present",
    story: "Consulting on 6–7 EdTech & health-tech platforms, building GenMCQ AI, SQL ETL pipelines, Playwright/K6 testing, and automating 500+ ABHA workflows.",
    accent: "#D92D43",
  },
  {
    id: "highlights",
    num: "04",
    label: "Captain & MEDEX",
    title: "Basketball Captain & MEDEX",
    meta: "CHRISPO Captain · ICMR MEDEX National Competition",
    story: "Captained CHRIST University's basketball team to a CHRISPO win and represented St. John's IT Department at ICMR's MEDEX National Competition.",
    accent: "#E8B04A",
  },
];

interface Spark {
  x: number;
  y: number;
  r: number;
  got: boolean;
}

interface GateObj {
  stageIdx: number;
  x: number;
  gapY: number;
  gapH: number;
  passed: boolean;
}

interface CloudObj {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
}

type GameMode = "idle" | "playing" | "done";

/**
 * Split-Screen Journey Section:
 * - Left: Playable Manga Paper-Plane Mini-Game (Arrow Keys / W-S / Mouse / Touch)
 * - Right: Always-readable vertical timeline synced live as you fly through each chapter gate!
 */
export default function AboutSkyPrologue({ onSkipToClosing }: { onSkipToClosing: () => void }) {
  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<GameMode>("idle");
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [passedCount, setPassedCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(0);

  const gameRef = useRef({
    mode: "idle" as GameMode,
    planeY: 0.5,
    targetY: 0.5,
    velY: 0,
    dist: 0,
    totalDist: 2650,
    score: 0,
    keys: { up: false, down: false },
    sparks: [] as Spark[],
    gates: [] as GateObj[],
    clouds: [] as CloudObj[],
    trail: [] as { x: number; y: number }[],
    unlocked: -1,
    shake: 0,
  });

  const seedWorldRefs = useCallback(() => {
    const g = gameRef.current;
    g.planeY = 0.5;
    g.targetY = 0.5;
    g.velY = 0;
    g.dist = 0;
    g.score = 0;
    g.unlocked = -1;
    g.shake = 0;
    g.trail = [];
    g.gates = JOURNEY_STAGES.map((_, i) => ({
      stageIdx: i,
      x: 500 + i * 590,
      gapY: [0.46, 0.36, 0.62, 0.48][i],
      gapH: 0.38,
      passed: false,
    }));
    g.sparks = Array.from({ length: 20 }, (_, i) => ({
      x: 320 + i * 115,
      y: 0.2 + ((i * 37) % 60) / 100,
      r: 8,
      got: false,
    }));
    g.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: i * 220,
      y: 0.14 + ((i * 29) % 72) / 100,
      w: 84 + (i % 3) * 28,
      h: 26 + (i % 2) * 12,
      speed: 0.45 + (i % 3) * 0.22,
    }));
  }, []);

  const startGame = useCallback(() => {
    seedWorldRefs();
    setScore(0);
    setProgressPct(0);
    setPassedCount(0);
    setActiveStageIdx(0);
    gameRef.current.mode = "playing";
    setMode("playing");
  }, [seedWorldRefs]);

  useEffect(() => {
    seedWorldRefs();
  }, [seedWorldRefs]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameRef.current.mode !== "playing") return;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        gameRef.current.keys.up = true;
      }
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        gameRef.current.keys.down = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") gameRef.current.keys.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") gameRef.current.keys.down = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = containerRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(300, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;
      const W = wrap.clientWidth || 720;
      const H = wrap.clientHeight || 420;
      const planeX = Math.min(130, W * 0.2);

      if (g.mode === "playing") {
        const speed = 240;
        g.dist += speed * dt;

        if (g.keys.up) g.targetY -= 1.05 * dt;
        if (g.keys.down) g.targetY += 1.05 * dt;
        g.targetY = Math.max(0.1, Math.min(0.9, g.targetY));

        const prevY = g.planeY;
        g.planeY += (g.targetY - g.planeY) * Math.min(1, dt * 11);
        g.velY = (g.planeY - prevY) / Math.max(dt, 0.001);

        g.trail.push({ x: planeX - 16, y: g.planeY * H });
        if (g.trail.length > 18) g.trail.shift();
        g.trail.forEach((pt) => {
          pt.x -= speed * dt * 0.9;
        });

        g.sparks.forEach((sp) => {
          const sx = sp.x - g.dist;
          const sy = sp.y * H;
          if (!sp.got && Math.hypot(sx - planeX, sy - g.planeY * H) < 30) {
            sp.got = true;
            g.score += 50;
            setScore(g.score);
            import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playSpark());
          }
        });

        g.gates.forEach((gate) => {
          const gx = gate.x - g.dist;
          if (!gate.passed && gx < planeX + 8) {
            gate.passed = true;
            const gy = gate.gapY * H;
            const inGap = Math.abs(g.planeY * H - gy) < (gate.gapH * H) / 2 + 16;
            if (inGap) {
              g.score += 150;
              setScore(g.score);
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
            } else {
              g.shake = 5;
            }
            if (gate.stageIdx > g.unlocked) {
              g.unlocked = gate.stageIdx;
              setPassedCount(gate.stageIdx + 1);
              setActiveStageIdx(gate.stageIdx);
            }
          }
        });

        g.clouds.forEach((c) => {
          c.x -= speed * dt * c.speed * 0.5;
          if (c.x + c.w < -40) c.x = W + 60;
        });

        setProgressPct(Math.min(100, Math.round((g.dist / g.totalDist) * 100)));

        if (g.dist >= g.totalDist) {
          g.mode = "done";
          setMode("done");
        }
      } else {
        g.planeY = reducedMotion ? 0.5 : 0.5 + Math.sin(now * 0.0028) * 0.035;
        g.clouds.forEach((c) => {
          if (!reducedMotion) c.x -= dt * 16 * c.speed;
          if (c.x + c.w < -40) c.x = W + 60;
        });
      }

      if (g.shake > 0) g.shake *= 0.85;

      ctx.save();
      if (g.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      }
      ctx.fillStyle = "#FAF8F4";
      ctx.fillRect(-10, -10, W + 20, H + 20);

      ctx.fillStyle = "rgba(13, 14, 18, 0.065)";
      for (let x = 16; x < W; x += 26) {
        for (let y = 16; y < H; y += 26) {
          ctx.beginPath();
          ctx.arc(x, y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (g.mode === "playing" && !reducedMotion) {
        ctx.strokeStyle = "rgba(13, 14, 18, 0.08)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 8; i++) {
          const ly = (i * 59 + now * 0.08) % H;
          const lx = W - ((now * 0.85 + i * 190) % (W + 220));
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 96, ly);
          ctx.stroke();
        }
      }

      g.clouds.forEach((c) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#0D0E12";
        ctx.lineWidth = 2;
        ctx.fillRect(c.x, c.y * H, c.w, c.h);
        ctx.strokeRect(c.x, c.y * H, c.w, c.h);
        ctx.fillStyle = "#0D0E12";
        ctx.fillRect(c.x + 3, c.y * H + c.h, c.w, 3);
      });

      g.gates.forEach((gate) => {
        const gx = gate.x - g.dist;
        if (gx < -100 || gx > W + 120) return;
        const stage = JOURNEY_STAGES[gate.stageIdx];
        const gy = gate.gapY * H;
        const gh = gate.gapH * H;

        ctx.fillStyle = gate.passed ? "#DCE4CC" : "#0D0E12";
        ctx.fillRect(gx - 7, 0, 14, Math.max(0, gy - gh / 2));
        ctx.fillRect(gx - 7, gy + gh / 2, 14, H);

        ctx.strokeStyle = gate.passed ? "#1F9D55" : stage.accent;
        ctx.lineWidth = 2.8;
        ctx.setLineDash(gate.passed ? [] : [6, 4]);
        ctx.strokeRect(gx - 11, gy - gh / 2, 22, gh);
        ctx.setLineDash([]);

        ctx.fillStyle = gate.passed ? "#DCE4CC" : "#FFFFFF";
        ctx.strokeStyle = "#0D0E12";
        ctx.lineWidth = 1.8;
        const tag = `${stage.num}`;
        const tw = 34;
        const labelY = Math.max(14, gy - gh / 2 - 26);
        ctx.fillRect(gx - tw / 2, labelY, tw, 20);
        ctx.strokeRect(gx - tw / 2, labelY, tw, 20);
        ctx.fillStyle = "#0D0E12";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(tag, gx, labelY + 13.5);
      });

      g.sparks.forEach((sp) => {
        if (sp.got) return;
        const sx = sp.x - g.dist;
        if (sx < -20 || sx > W + 20) return;
        const sy = sp.y * H;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(now * 0.004);
        ctx.fillStyle = "#E8B04A";
        ctx.strokeStyle = "#0D0E12";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -sp.r);
        ctx.lineTo(sp.r * 0.7, 0);
        ctx.lineTo(0, sp.r);
        ctx.lineTo(-sp.r * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      if (g.trail.length > 1) {
        ctx.strokeStyle = "#D92D43";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(g.trail[0].x, g.trail[0].y);
        for (let i = 1; i < g.trail.length; i++) {
          ctx.lineTo(g.trail[i].x, g.trail[i].y);
        }
        ctx.stroke();
      }

      const py = g.planeY * H;
      const tilt = Math.max(-0.42, Math.min(0.42, g.velY * 0.35));
      ctx.save();
      ctx.translate(planeX, py);
      ctx.rotate(tilt);

      ctx.fillStyle = "rgba(13,14,18,0.2)";
      ctx.beginPath();
      ctx.moveTo(26, 6);
      ctx.lineTo(-20, -8);
      ctx.lineTo(-12, 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#0D0E12";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-22, -13);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D92D43";
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-12, 0);
      ctx.lineTo(-18, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      ctx.restore();

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gameRef.current.mode !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientY - rect.top) / Math.max(1, rect.height);
    gameRef.current.targetY = Math.max(0.08, Math.min(0.92, frac));
  };

  return (
    <section className="manga-paper-bg relative mx-auto max-w-[1440px] border-y-[3px] border-[#0D0E12] px-5 py-14 sm:px-9">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#D92D43] uppercase">
            MY JOURNEY · READ OR PLAY
          </p>
          <h2 className="font-anton mt-1 text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] text-[#0D0E12] uppercase">
            The Journey In Motion
          </h2>
          <p className="mt-2 max-w-xl text-sm font-semibold text-[#222222]">
            Read the full timeline on the right anytime — or steer the paper plane on the left with{" "}
            <span className="underline decoration-[#D92D43] decoration-2">Arrow Keys / W-S / Mouse</span> to unlock
            each chapter as you fly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="manga-panel px-3.5 py-2 font-mono text-xs font-bold">
            SPARKS: <span className="text-[#D92D43]">{score}</span>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex cursor-pointer items-center gap-2 border-[2.5px] border-[#0D0E12] bg-[#D92D43] px-4 py-2 font-mono text-xs font-bold text-white uppercase shadow-[4px_4px_0_#0D0E12] transition hover:-translate-y-0.5"
          >
            {mode === "idle" ? <Play className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
            <span>{mode === "idle" ? "Play Flight" : "Fly Again"}</span>
          </button>
        </div>
      </div>

      {/* Split-Screen: Playable Game (Left) + Always-Readable Synchronized Story Timeline (Right) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* LEFT: Playable Game Canvas */}
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onClick={() => {
            if (mode === "idle") startGame();
          }}
          className={`manga-panel relative min-h-[380px] overflow-hidden lg:col-span-7 lg:min-h-[460px] ${
            mode === "playing" ? "cursor-ns-resize" : "cursor-pointer"
          }`}
        >
          <canvas ref={canvasRef} className="block h-full w-full" />

          <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-[#0D0E12]/10">
            <div style={{ width: `${progressPct}%` }} className="h-full bg-[#D92D43] transition-[width] duration-75" />
          </div>

          {mode === "idle" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF8F4]/72 p-4 text-center backdrop-blur-[1px]">
              <h3 className="font-anton text-3xl text-[#0D0E12] uppercase sm:text-4xl">
                Fly From Schooling To Now
              </h3>
              <p className="mt-1.5 text-xs font-semibold text-[#333333]">
                The timeline stays readable on the right while you fly!
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startGame();
                }}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 border-[3px] border-[#0D0E12] bg-[#0D0E12] px-6 py-2.5 font-mono text-xs font-bold tracking-[0.14em] text-[#FAF8F4] uppercase shadow-[4px_4px_0_#D92D43] transition hover:-translate-y-0.5 hover:bg-[#D92D43]"
              >
                <Play className="h-4 w-4" />
                <span>Start Flight</span>
              </button>
            </div>
          )}

          {mode === "done" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF8F4]/88 p-5 text-center">
              <div className="manga-panel max-w-sm p-6">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center border-2 border-[#0D0E12] bg-[#E8B04A]">
                  <Trophy className="h-5 w-5 text-[#0D0E12]" />
                </div>
                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D92D43] uppercase">
                  COMPLETE · SCORE {score}
                </p>
                <h3 className="font-anton mt-1 text-2xl text-[#0D0E12] uppercase">All 4 Chapters Cleared!</h3>
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startGame();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-[#D92D43] px-4 py-2 font-mono text-[11px] font-bold text-white uppercase"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Fly Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSkipToClosing();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-[#DCE4CC] px-4 py-2 font-mono text-[11px] font-bold text-[#0D0E12] uppercase"
                  >
                    <span>Continue</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Always-Readable Synchronized Story Timeline */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          {JOURNEY_STAGES.map((stage, idx) => {
            const isActive = activeStageIdx === idx;
            const isPassed = idx < passedCount;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageIdx(idx)}
                className={`cursor-pointer border-[2.5px] p-4 text-left transition ${
                  isActive
                    ? "border-[#D92D43] bg-[#FFF8EB] shadow-[5px_5px_0_#0D0E12]"
                    : "border-[#0D0E12] bg-white shadow-[4px_4px_0_#0D0E12] hover:bg-[#FAF8F4]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#D92D43] uppercase">
                    {stage.num} · {stage.meta}
                  </span>
                  {isPassed && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F9D55]" />}
                </div>
                <h3 className="font-anton mt-1 text-xl leading-tight text-[#0D0E12] uppercase">{stage.title}</h3>
                <p className="mt-1 text-[12.5px] leading-[1.45] font-semibold text-[#333333]">{stage.story}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

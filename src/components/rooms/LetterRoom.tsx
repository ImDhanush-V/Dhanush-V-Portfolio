"use client";

import { ArrowLeft, Check, Copy, Mail, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { PROFILE } from "@/src/data/profile";

/**
 * Lightweight canvas sakura petal shower strictly scoped to Letter Room (Part 5.4).
 */
function SakuraCanvasShower() {
  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const liteMode = useStoryStore((s) => s.liteMode);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion || liteMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const petals = Array.from({ length: 28 }, (_, i) => ({
      x: (i / 28) * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 6 + Math.random() * 7,
      speedY: 0.45 + Math.random() * 0.65,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        p.y += p.speedY;
        p.sway += 0.015;
        p.x += Math.sin(p.sway) * 0.45;
        p.rot += 0.01;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = "rgba(242, 167, 190, 0.45)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion, liteMode]);

  if (reducedMotion || liteMode) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
    />
  );
}

/**
 * Part 5.4 LETTER Room:
 * - Only soft Dusk Plum (#2A1B3D), Sakura (#F2A7BE), Moon Cream (#FFF1E6) moment on the site
 * - Rooftop night lights & gentle sakura petal shower
 * - Unfolding paper letter in Yomogi handwriting font
 * - Email link, Asia/Kolkata live clock, response time, honeypot-validated form, Back to hallway
 */
export default function LetterRoom() {
  const { exitRoom } = useItomScene();
  const [unfolded, setUnfolded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [istClock, setIstClock] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [formState, setFormState] = useState<"idle" | "error" | "drafted">("idle");
  const [formNotice, setFormNotice] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setUnfolded(true), 140);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const tick = () => {
      setIstClock(
        new Date().toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    };
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    if (!name.trim() || !email.includes("@") || message.trim().length < 6) {
      setFormState("error");
      setFormNotice("Please enter your name, a valid email, and a short message.");
      return;
    }

    const subject = encodeURIComponent(`Portfolio Hello from ${name.trim()}`);
    const body = encodeURIComponent(
      `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setFormState("drafted");
    setFormNotice("Opened your email client with a pre-filled note.");
  };

  return (
    <div className="relative space-y-16 text-[#FFF1E6]">
      <SakuraCanvasShower />

      {/* Warm Rooftop String Lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none flex justify-between px-4 opacity-80"
      >
        {Array.from({ length: 11 }).map((_, idx) => (
          <span
            key={idx}
            className="h-2.5 w-2.5 rounded-full bg-[#FFF1E6] shadow-[0_0_16px_4px_rgba(242,167,190,0.65)]"
          />
        ))}
      </div>

      {/* Hero Story Beat */}
      <header className="relative z-10 space-y-3 text-center">
        <p className="font-zen text-xs font-bold tracking-[0.24em] text-[#D92D43] uppercase">
          Epilogue · Every story has a quiet scene near the end.
        </p>
        <h1 className="font-yomogi text-4xl leading-tight text-[#FAF8F4] sm:text-6xl">
          Some stories start with a hello.
        </h1>
      </header>

      {/* Unfolding Manga Washi-Paper Letter */}
      <section
        className={`relative z-10 mx-auto max-w-3xl origin-top border-2 border-[#0D0E12] bg-[#FAF8F4] p-7 text-[#0D0E12] shadow-[10px_10px_0_#D92D43] transition-all duration-700 sm:p-12 ${
          unfolded ? "scale-y-100 opacity-100" : "scale-y-75 opacity-0"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A1B3D]/15 pb-4 font-zen text-xs font-bold text-[#2A1B3D]/70">
          <span>STATUS: OPEN FOR NEW PROJECTS</span>
          <span>BENGALURU · {istClock || "IST"}</span>
          <span>REPLIES WITHIN 24H</span>
        </div>

        <div className="font-yomogi mt-7 space-y-5 text-lg leading-relaxed sm:text-xl">
          <p>Thanks for walking all the way to the end of the hallway.</p>
          <p>
            Whether you need an interactive product launch, applied AI workflow, or clinical data
            diagnostics built with care, write a line — I read every message myself.
          </p>
        </div>

        {/* Direct Large Email Link + Copy Action */}
        <div className="mt-8 flex flex-col gap-3 border-y border-[#2A1B3D]/15 py-6 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={`mailto:${PROFILE.email}`}
            className="font-anton inline-flex min-w-0 items-center gap-2 text-[clamp(1.02rem,4.3vw,1.9rem)] tracking-[0.015em] text-[#2A1B3D] underline decoration-[#F2A7BE] decoration-4 underline-offset-4 hover:text-[#D7263D]"
          >
            <Mail className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <span className="break-words">{PROFILE.email}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playSpark());
              void handleCopyEmail();
            }}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-2 border-[#2A1B3D] bg-[#2A1B3D] px-4 py-2 font-zen text-xs font-bold tracking-[0.14em] text-[#FFF1E6] uppercase transition hover:bg-[#F2A7BE] hover:text-[#2A1B3D]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "Copied" : "Copy Email"}</span>
          </button>
        </div>

        {/* Optional Honeypot-Validated Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <p className="font-zen text-xs font-bold tracking-[0.18em] text-[#2A1B3D]/70 uppercase">
            Or send a quick note right here
          </p>

          {/* Honeypot field */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="letter-name" className="font-zen block text-xs font-bold">
                Name
              </label>
              <input
                id="letter-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="font-zen mt-1 w-full border-2 border-[#2A1B3D]/25 bg-white px-3.5 py-2.5 text-sm text-[#2A1B3D] focus:border-[#2A1B3D] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="letter-email" className="font-zen block text-xs font-bold">
                Email
              </label>
              <input
                id="letter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                className="font-zen mt-1 w-full border-2 border-[#2A1B3D]/25 bg-white px-3.5 py-2.5 text-sm text-[#2A1B3D] focus:border-[#2A1B3D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="letter-msg" className="font-zen block text-xs font-bold">
              Message
            </label>
            <textarea
              id="letter-msg"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me what we're building..."
              className="font-zen mt-1 w-full border-2 border-[#2A1B3D]/25 bg-white px-3.5 py-2.5 text-sm text-[#2A1B3D] focus:border-[#2A1B3D] focus:outline-none"
            />
          </div>

          {formNotice && (
            <p
              className={`font-zen text-xs font-bold ${
                formState === "error" ? "text-[#D7263D]" : "text-[#2A1B3D]"
              }`}
            >
              {formNotice}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#2A1B3D] bg-[#F2A7BE] px-6 py-2.5 font-zen text-xs font-bold tracking-[0.16em] text-[#2A1B3D] uppercase shadow-[4px_4px_0_#2A1B3D] transition hover:-translate-y-0.5"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Draft Letter</span>
          </button>
        </form>
      </section>

      {/* Final Line + Back to Hallway */}
      <section className="relative z-10 space-y-5 pb-6 text-center">
        <p className="font-yomogi text-2xl text-[#F2A7BE]">To be continued…</p>
        <button
          type="button"
          onClick={exitRoom}
          className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#F2A7BE] bg-[#2A1B3D] px-6 py-3 font-zen text-xs font-bold tracking-[0.16em] text-[#FFF1E6] uppercase shadow-[4px_4px_0_#F2A7BE] transition hover:bg-[#F2A7BE] hover:text-[#2A1B3D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to hallway</span>
        </button>
      </section>
    </div>
  );
}

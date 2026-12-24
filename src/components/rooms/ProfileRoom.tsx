"use client";

import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, LayoutGrid, Upload, Zap } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { ABOUT_PLACEHOLDER_ASSETS } from "@/src/data/aboutAssets";
import { PROFILE } from "@/src/data/profile";
import AboutSkyPrologue from "./AboutSkyPrologue";

gsap.registerPlugin(ScrollTrigger, Flip);

type CollageMode = "mess" | "tidy" | "stack";

interface ChaosObjectSpec {
  id: string;
  label: string;
  widthPx: number;
  isCutout: boolean;
  mess: { xPct: number; yPx: number; rot: number; z: number };
  stack: { dx: number; dy: number; rot: number; z: number };
  popRot: number;
}

const HERO_DATA = {
  eyebrowContact: "CONTACT",
  displayName: "DHANUSH V.",
  bioLabel: "ABOUT ME",
  bioParagraph:
    "I'm Dhanush — a Bengaluru-based Technical Coordinator, Developer, and MSc Data Analytics student who loves turning messy real-world workflows into reliable systems. From SQL pipelines and clinical EdTech platforms to clean web interfaces, I care about building software that actually helps people get their work done faster.",
  hoverFunnyTitle: "Real Talk",
  hoverFunnyText:
    "If it works on my laptop, it's basically production. Half my day is turning doctors' chaotic Excel sheets into clean apps, and the other half is asking why one missing semicolon ruined my whole mood.",
};

const CHAOS_OBJECTS: ChaosObjectSpec[] = [
  {
    id: "anime-collectible",
    label: "Toji Standing Cutout",
    widthPx: 126,
    isCutout: true,
    mess: { xPct: 3, yPx: 18, rot: -4, z: 14 },
    stack: { dx: -26, dy: -22, rot: -6, z: 18 },
    popRot: -5,
  },
  {
    id: "dv-app-badge",
    label: "DV Manga Crest",
    widthPx: 98,
    isCutout: false,
    mess: { xPct: 22, yPx: 54, rot: -13, z: 15 },
    stack: { dx: 18, dy: -16, rot: 7, z: 17 },
    popRot: 5,
  },
  {
    id: "center-polaroid",
    label: ABOUT_PLACEHOLDER_ASSETS.mainPortrait.alt,
    widthPx: 244,
    isCutout: false,
    mess: { xPct: 40, yPx: 6, rot: -3, z: 22 },
    stack: { dx: 0, dy: 0, rot: -2, z: 26 },
    popRot: -3,
  },
  {
    id: "code-ribbon",
    label: "Visual Studio Code",
    widthPx: 108,
    isCutout: true,
    mess: { xPct: 68, yPx: 36, rot: 16, z: 15 },
    stack: { dx: -18, dy: 14, rot: 9, z: 16 },
    popRot: 7,
  },
  {
    id: "smartphone",
    label: "Titanium Pro Smartphone",
    widthPx: 118,
    isCutout: true,
    mess: { xPct: 90, yPx: 24, rot: 14, z: 16 },
    stack: { dx: 24, dy: -10, rot: -6, z: 15 },
    popRot: 6,
  },
  {
    id: "camera-walk-photo",
    label: "Morning Walk Frame",
    widthPx: 174,
    isCutout: false,
    mess: { xPct: 18, yPx: 255, rot: -6, z: 13 },
    stack: { dx: -20, dy: 18, rot: 6, z: 14 },
    popRot: -5,
  },
  {
    id: "earbuds",
    label: "Wireless Earbuds Case",
    widthPx: 122,
    isCutout: true,
    mess: { xPct: 8, yPx: 495, rot: 7, z: 18 },
    stack: { dx: 16, dy: 22, rot: -4, z: 19 },
    popRot: 4,
  },
  {
    id: "fountain-pen",
    label: "Fountain Pen",
    widthPx: 98,
    isCutout: true,
    mess: { xPct: 38, yPx: 430, rot: 26, z: 19 },
    stack: { dx: -12, dy: -8, rot: 14, z: 20 },
    popRot: -7,
  },
  {
    id: "sunglasses",
    label: "Black Sunglasses",
    widthPx: 190,
    isCutout: true,
    mess: { xPct: 73, yPx: 235, rot: 7, z: 17 },
    stack: { dx: 22, dy: 12, rot: 5, z: 21 },
    popRot: 6,
  },
  {
    id: "controller",
    label: "Gaming Controller",
    widthPx: 198,
    isCutout: true,
    mess: { xPct: 76, yPx: 430, rot: -10, z: 20 },
    stack: { dx: -14, dy: 20, rot: -5, z: 22 },
    popRot: -6,
  },
  {
    id: "pothos-plant",
    label: "Studio Pothos Plant",
    widthPx: 176,
    isCutout: true,
    mess: { xPct: 91, yPx: 345, rot: 2, z: 19 },
    stack: { dx: 18, dy: 26, rot: 3, z: 23 },
    popRot: 4,
  },
];

const STAGE3_BEATS = [
  "01 — Turning raw operational data into clean reporting pipelines.",
  "02 — Statistical analysis, Python modeling & Applied AI workflows.",
  "03 — Building full-stack tools doctors and teams actually enjoy using.",
  "04 — Stress-testing platforms with Playwright & K6 before release.",
];

const RESUME_CRAFT_ITEMS = [
  { num: "01", label: "SQL Pipelines & ETL", tag: "DATA ENG" },
  { num: "02", label: "Python, ML & Analytics", tag: "INSIGHTS" },
  { num: "03", label: "Backend & Web Systems", tag: "FULL-STACK" },
  { num: "04", label: "Testing & Automation", tag: "QA & LOAD" },
];

export default function ProfileRoom() {
  const { exitRoom, triggerDoorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const [collageMode, setCollageMode] = useState<CollageMode>("mess");
  const [dragOffsets, setDragOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const [mainPortraitSrc, setMainPortraitSrc] = useState<string>(ABOUT_PLACEHOLDER_ASSETS.mainPortrait.src);
  const [fullBodySrc, setFullBodySrc] = useState<string>(ABOUT_PLACEHOLDER_ASSETS.fullBodyPortrait.src);
  const [localClock, setLocalClock] = useState("10:00 in India");
  const [reelTick, setReelTick] = useState(0);
  const [pausedReel, setPausedReel] = useState<string | null>(null);
  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [impactFlash, setImpactFlash] = useState(false);
  const [stage2Width, setStage2Width] = useState(1280);
  const [bioFlipped, setBioFlipped] = useState(false);
  const [disciplineFlipped, setDisciplineFlipped] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const heroSfxRef = useRef<HTMLDivElement | null>(null);
  const stage2Ref = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const stage3TrackRef = useRef<HTMLDivElement | null>(null);
  const stage3HeadingRef = useRef<HTMLHeadingElement | null>(null);
  const stage3GraphicRef = useRef<SVGSVGElement | null>(null);
  const stage3PortraitRef = useRef<HTMLDivElement | null>(null);
  const craftRefs = useRef<(HTMLDivElement | null)[]>([]);

  const stage5Ref = useRef<HTMLElement | null>(null);
  const helloWatermarkRef = useRef<HTMLDivElement | null>(null);

  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    baseDx: number;
    baseDy: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
  } | null>(null);

  const triggerFlashFrame = useCallback(() => {
    if (reducedMotion) return;
    setImpactFlash(true);
    window.setTimeout(() => setImpactFlash(false), 140);
  }, [reducedMotion]);

  useEffect(() => {
    const updateClock = () => {
      const timeStr = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setLocalClock(`${timeStr} in India`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 20000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => setReelTick((t) => t + 1), 420);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // Measure Stage 2 stage width cleanly without overlapping GSAP Flip
  useEffect(() => {
    const updateWidth = () => {
      if (stage2Ref.current) setStage2Width(stage2Ref.current.clientWidth);
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Touch Viewport Center Observer: brings centered B&W images to full color automatically on touch screens
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouchDevice = window.matchMedia("(hover: none)").matches;
    if (!isTouchDevice) return;
    const root = rootRef.current;
    if (!root) return;

    const els = root.querySelectorAll<HTMLElement>(".manga-media, .manga-cutout");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-in-view", entry.isIntersecting);
        });
      },
      { threshold: 0.65 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Scroll-Driven Masked Reveals, Elastic "POP" Kinematics & Pinned Resume Section
  useEffect(() => {
    if (reducedMotion) return;
    const root = rootRef.current;
    if (!root) return;
    const scroller = (root.closest('[tabindex="-1"]') as HTMLElement | null) ?? window;

    const ctx = gsap.context(() => {
      // Hero Masked Headline Reveal + Ink-Impact Shake
      if (heroTitleRef.current) {
        const tl = gsap.timeline();
        tl.fromTo(
          heroTitleRef.current,
          { yPercent: 105, opacity: 0.2 },
          { yPercent: 0, opacity: 1, duration: 0.72, ease: "power4.out" }
        )
          .to(heroTitleRef.current, { x: -5, duration: 0.04 })
          .to(heroTitleRef.current, { x: 4, duration: 0.04 })
          .to(heroTitleRef.current, { x: 0, duration: 0.05 });

        if (heroSfxRef.current) {
          gsap.fromTo(
            heroSfxRef.current,
            { scale: 0.4, rotation: -18, opacity: 0 },
            { scale: 1, rotation: -6, opacity: 1, duration: 0.65, delay: 0.35, ease: "back.out(2)" }
          );
        }
      }

      // Generic Elastic "POP" Panels across sections (scale 0.6 -> 1, stagger 0.06s, back.out(1.7))
      const popEls = root.querySelectorAll<HTMLElement>("[data-manga-pop]");
      if (popEls.length) {
        gsap.fromTo(
          popEls,
          { scale: 0.6, rotation: -4, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.07,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: popEls[0],
              scroller,
              start: "top 92%",
              once: true,
            },
          }
        );
      }

      // Masked Panel Headlines (translateY 100% -> 0 + micro impact shake)
      const maskHeads = root.querySelectorAll<HTMLElement>("[data-manga-mask]");
      maskHeads.forEach((head) => {
        const htl = gsap.timeline({
          scrollTrigger: {
            trigger: head,
            scroller,
            start: "top 90%",
            once: true,
          },
        });
        htl
          .fromTo(head, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.62, ease: "power3.out" })
          .to(head, { x: -3, duration: 0.035 })
          .to(head, { x: 3, duration: 0.035 })
          .to(head, { x: 0, duration: 0.04 });
      });

      // Stage 2: Elastic POP entrance for Chaos Objects when entering viewport
      if (stage2Ref.current) {
        const chaosEls = CHAOS_OBJECTS.map((o) => itemRefs.current[o.id]).filter(Boolean) as HTMLElement[];
        gsap.fromTo(
          chaosEls,
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.72,
            stagger: 0.055,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: stage2Ref.current,
              scroller,
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      // Stage 3: Pinned Scroll Timeline (Pinned Crest + Toji Cutout + Changing Sublines + Resume Services 01..04)
      if (stage3TrackRef.current) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage3TrackRef.current,
            scroller,
            start: "top 10%",
            end: "bottom 92%",
            scrub: 0.55,
            onUpdate: (self) => {
              const beat = Math.min(STAGE3_BEATS.length - 1, Math.floor(self.progress * STAGE3_BEATS.length));
              setActiveBeatIdx((prev) => (prev === beat ? prev : beat));
            },
          },
        });

        if (stage3HeadingRef.current) {
          tl.fromTo(stage3HeadingRef.current, { x: 90, opacity: 0.25 }, { x: 0, opacity: 1, duration: 0.25, ease: "none" }, 0);
        }

        if (stage3GraphicRef.current) {
          tl.fromTo(stage3GraphicRef.current, { scale: 0.9, rotate: -4 }, { scale: 1.03, rotate: 2, duration: 0.95, ease: "none" }, 0);
        }

        if (stage3PortraitRef.current) {
          tl.fromTo(
            stage3PortraitRef.current,
            { clipPath: "inset(14% 0% 0% 0%)", scale: 0.95 },
            { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.3, ease: "none" },
            0.04
          );
        }

        craftRefs.current.forEach((el, idx) => {
          if (!el) return;
          tl.fromTo(
            el,
            { y: 28, scale: 0.88, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.18, ease: "back.out(1.5)" },
            0.2 + idx * 0.18
          );
        });
      }

      // Stage 4: Elastic Ink-Panel Clip Reveals on Interest Cards
      const interestFrames = root.querySelectorAll<HTMLElement>("[data-interest-clip]");
      interestFrames.forEach((frame, idx) => {
        gsap.fromTo(
          frame,
          { clipPath: "inset(18% 0% 0% 0%)", scale: 0.85, rotation: idx % 2 === 0 ? -2 : 2 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            rotation: 0,
            ease: "back.out(1.4)",
            scrollTrigger: {
              trigger: frame,
              scroller,
              start: "top 92%",
              end: "top 50%",
              scrub: 0.45,
            },
          }
        );
      });

      // Stage 5 Watermark
      if (stage5Ref.current) {
        gsap.fromTo(
          stage5Ref.current,
          { y: 36, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage5Ref.current,
              scroller,
              start: "top 90%",
              end: "top 48%",
              scrub: 0.55,
            },
          }
        );
      }

      if (helloWatermarkRef.current) {
        gsap.fromTo(
          helloWatermarkRef.current,
          { y: 50, opacity: 0.02 },
          {
            y: 0,
            opacity: 0.075,
            ease: "none",
            scrollTrigger: {
              trigger: helloWatermarkRef.current.parentElement,
              scroller,
              start: "top 95%",
              end: "bottom bottom",
              scrub: 0.55,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  // GSAP Flip Mode Switcher: Mess <-> Tidy <-> Stack with bouncy back.out(1.7) stagger
  const switchMode = useCallback(
    (next: CollageMode) => {
      if (next === collageMode) return;
      import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
      const targets = CHAOS_OBJECTS.map((o) => itemRefs.current[o.id]).filter(Boolean) as HTMLElement[];
      if (!reducedMotion && targets.length) {
        flipStateRef.current = Flip.getState(targets, { props: "transform" });
        triggerFlashFrame();
      }
      setDragOffsets({});
      setCollageMode(next);
    },
    [collageMode, reducedMotion, triggerFlashFrame]
  );

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.75,
      ease: "back.out(1.7)",
      stagger: 0.045,
      scale: true,
    });
  }, [collageMode]);

  // Pointer Drag with Inertial Glide on Release (Mess Mode)
  const onPointerDownItem = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (collageMode !== "mess") return;
    if ((e.target as HTMLElement).closest("label, button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = dragOffsets[id] ?? { dx: 0, dy: 0 };
    dragStateRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      baseDx: current.dx,
      baseDy: current.dy,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: e.timeStamp,
      vx: 0,
      vy: 0,
    };
  };

  const onPointerMoveItem = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st) return;
    const now = e.timeStamp;
    const dt = Math.max(8, now - st.lastTime);
    st.vx = ((e.clientX - st.lastX) / dt) * 16;
    st.vy = ((e.clientY - st.lastY) / dt) * 16;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.lastTime = now;

    const dx = Math.max(-200, Math.min(200, st.baseDx + (e.clientX - st.startX)));
    const dy = Math.max(-160, Math.min(160, st.baseDy + (e.clientY - st.startY)));
    setDragOffsets((prev) => ({ ...prev, [st.id]: { dx, dy } }));
  };

  const onPointerUpItem = () => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    if (!st || reducedMotion) return;

    const el = itemRefs.current[st.id];
    const clampDx = Math.max(-200, Math.min(200, (dragOffsets[st.id]?.dx ?? st.baseDx) + st.vx * 4.5));
    const clampDy = Math.max(-160, Math.min(160, (dragOffsets[st.id]?.dy ?? st.baseDy) + st.vy * 4.5));

    if (Math.hypot(st.vx, st.vy) > 1.2 && el) {
      setDragOffsets((prev) => ({ ...prev, [st.id]: { dx: clampDx, dy: clampDy } }));
      gsap.fromTo(
        el,
        { scale: 1.05 },
        { scale: 1, duration: 0.42, ease: "power3.out" }
      );
    }
  };

  const handleUploadImage = (setter: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const scrollToClosing = () => {
    const el = stage5Ref.current;
    const scroller = rootRef.current?.closest('[tabindex="-1"]') as HTMLElement | null;
    if (el && scroller) {
      scroller.scrollTo({ top: el.offsetTop, behavior: "smooth" });
    } else if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToTop = () => {
    window.dispatchEvent(new CustomEvent("dv:scroll-room-top"));
  };

  const renderObjectArtwork = (item: ChaosObjectSpec) => {
    if (item.id === "center-polaroid") {
      return (
        <div className="manga-panel manga-color-card group relative w-full bg-white p-3 pb-7">
          <div className="relative aspect-[4/4.6] w-full overflow-hidden border-2 border-[#0D0E12] bg-[#111111]">
            <img
              src={mainPortraitSrc}
              alt={ABOUT_PLACEHOLDER_ASSETS.mainPortrait.alt}
              draggable={false}
              className="h-full w-full object-cover object-center"
            />
            <label className="absolute right-2 bottom-2 z-20 inline-flex cursor-pointer items-center gap-1 border-2 border-[#0D0E12] bg-[#FAF8F4] px-2 py-1 font-mono text-[10px] font-bold tracking-wider text-[#0D0E12] uppercase opacity-0 transition group-hover:opacity-100">
              <Upload className="h-3 w-3" />
              <span>Photo</span>
              <input type="file" accept="image/*" onChange={handleUploadImage(setMainPortraitSrc)} className="hidden" />
            </label>
          </div>
          <p className="mt-2.5 text-center font-mono text-[11px] font-bold text-[#0D0E12]">
            Me, between two deadlines
          </p>
        </div>
      );
    }

    if (item.id === "camera-walk-photo") {
      return (
        <div className="manga-panel manga-color-card w-full bg-white p-2.5 pb-6">
          <div className="aspect-square w-full overflow-hidden border-2 border-[#0D0E12] bg-[#111111]">
            <img
              src={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.morningWalkPhoto.src}
              alt={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.morningWalkPhoto.label}
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-2 text-center font-mono text-[11px] font-bold text-[#0D0E12]">Last light</p>
        </div>
      );
    }

    if (item.id === "anime-collectible") {
      return (
        <img
          src={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.animeCollectible.src}
          alt={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.animeCollectible.label}
          draggable={false}
          className={`mx-auto object-contain drop-shadow-[6px_6px_0_#0D0E12] transition duration-200 hover:scale-105 ${
            collageMode === "tidy" ? "max-h-[180px] w-auto" : "h-auto w-full"
          }`}
        />
      );
    }

    if (item.id === "dv-app-badge") {
      return (
        <div className="manga-color-card flex aspect-square w-full items-center justify-center border-[3px] border-[#0D0E12] bg-[#FAF8F4] p-3 shadow-[6px_6px_0_#D92D43]">
          <img src="./images/dv-logo.svg" alt="DV Crest" draggable={false} className="h-auto w-full object-contain" />
        </div>
      );
    }

    if (item.id === "code-ribbon") {
      return (
        <svg viewBox="0 0 128 128" className="h-auto w-full">
          <path d="M88 12 L112 24 L112 104 L88 116 L40 78 L18 90 L7 79 L29 64 L7 49 L18 38 L40 50 Z" fill="#2589E6" stroke="#0D0E12" strokeWidth="3.2" />
          <path d="M88 12 L112 24 L112 104 L88 116 L88 73 L59 64 L88 55 Z" fill="#145CA8" stroke="#0D0E12" strokeWidth="3" />
        </svg>
      );
    }

    if (item.id === "smartphone") {
      return (
        <svg viewBox="0 0 128 232" className="h-auto w-full">
          <rect x="8" y="6" width="112" height="220" rx="22" fill="#3D4A3B" stroke="#0D0E12" strokeWidth="4" />
          <rect x="19" y="17" width="48" height="48" rx="12" fill="#2E382D" stroke="#0D0E12" strokeWidth="2.5" />
          <circle cx="32" cy="30" r="8.5" fill="#121612" stroke="#788877" strokeWidth="2" />
          <circle cx="32" cy="52" r="8.5" fill="#121612" stroke="#788877" strokeWidth="2" />
          <circle cx="53" cy="41" r="8.5" fill="#121612" stroke="#788877" strokeWidth="2" />
          <circle cx="53" cy="25" r="3.4" fill="#F0EBCE" />
          <circle cx="64" cy="120" r="7.5" fill="#1C231B" />
        </svg>
      );
    }

    if (item.id === "earbuds") {
      return (
        <svg viewBox="0 0 156 138" className="h-auto w-full">
          <rect x="20" y="56" width="116" height="68" rx="24" fill="#FFFFFF" stroke="#0D0E12" strokeWidth="3.5" />
          <path d="M26 54 C26 22, 130 22, 130 54 Z" fill="#EFEFF4" stroke="#0D0E12" strokeWidth="3.2" />
          <rect x="44" y="34" width="18" height="46" rx="9" fill="#FFFFFF" stroke="#0D0E12" strokeWidth="2.6" />
          <circle cx="53" cy="43" r="7.5" fill="#FFFFFF" stroke="#0D0E12" strokeWidth="2.6" />
          <rect x="94" y="34" width="18" height="46" rx="9" fill="#FFFFFF" stroke="#0D0E12" strokeWidth="2.6" />
          <circle cx="103" cy="43" r="7.5" fill="#FFFFFF" stroke="#0D0E12" strokeWidth="2.6" />
          <circle cx="78" cy="76" r="3.2" fill="#3CC76A" stroke="#0D0E12" strokeWidth="1" />
        </svg>
      );
    }

    if (item.id === "fountain-pen") {
      return (
        <svg viewBox="0 0 80 184" className="h-auto w-full">
          <path d="M35 12 L45 12 L49 136 L31 136 Z" fill="#14151A" stroke="#0D0E12" strokeWidth="2.5" />
          <rect x="32" y="72" width="16" height="6" fill="#E8B04A" stroke="#0D0E12" strokeWidth="1.8" />
          <path d="M33 136 L47 136 L40 168 Z" fill="#E8B04A" stroke="#0D0E12" strokeWidth="2.2" />
          <line x1="40" y1="143" x2="40" y2="168" stroke="#0D0E12" strokeWidth="1.5" />
        </svg>
      );
    }

    if (item.id === "sunglasses") {
      return (
        <img
          src={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.sunglasses.src}
          alt={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.sunglasses.label}
          draggable={false}
          className="h-auto w-full object-contain mix-blend-multiply"
        />
      );
    }

    if (item.id === "controller") {
      return (
        <img
          src={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.controller.src}
          alt={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.controller.label}
          draggable={false}
          className="h-auto w-full object-contain mix-blend-multiply"
        />
      );
    }

    return (
      <img
        src={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.plant.src}
        alt={ABOUT_PLACEHOLDER_ASSETS.floatingObjects.plant.label}
        draggable={false}
        className="h-auto w-full object-contain mix-blend-multiply"
      />
    );
  };

  return (
    <div
      ref={rootRef}
      className="manga-paper-bg min-h-screen w-full overflow-x-clip text-[#0D0E12]"
      style={{ fontFamily: "var(--font-zen), var(--font-manrope), system-ui, sans-serif" }}
    >
      {/* Brief White Impact Flash Overlay */}
      {impactFlash && (
        <div
          aria-hidden="true"
          className="manga-speedlines pointer-events-none fixed inset-0 z-[95] bg-white/85"
        />
      )}

      {/* =====================================================================
          HERO SPREAD — MANGA PANEL CAPS + RADIAL SPEEDLINES + HEAVY ANTON NAME
      ===================================================================== */}
      <section className="relative mx-auto max-w-[1440px] px-5 pt-8 pb-8 sm:px-9 sm:pt-12">
        <div aria-hidden="true" className="manga-speedlines pointer-events-none absolute inset-0 opacity-75" />

        {/* Minimal Clean Top Row (No redundant Dhanush.Dev / Role / Year clutter) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 font-mono text-[11px] font-bold tracking-[0.12em] uppercase">
          <span className="text-[#D92D43]">Bengaluru, India</span>
          <a
            href={`mailto:${PROFILE.email}`}
            className="text-[#0D0E12] underline decoration-[#D92D43] decoration-2 underline-offset-4 transition hover:text-[#D92D43]"
          >
            {PROFILE.email}
          </a>
        </div>

        {/* Massive Width-Filling Heavy Condensed Manga Name */}
        <div className="relative z-10 overflow-visible pt-7 pb-2 sm:overflow-hidden sm:py-2">
          <div
            ref={heroSfxRef}
            aria-hidden="true"
            className="manga-sfx pointer-events-none absolute top-0 right-1 z-20 -rotate-6 text-2xl sm:top-1 sm:right-6 sm:text-6xl"
          >
            ドン!!
          </div>
          <h1
            ref={heroTitleRef}
            className="font-anton w-full text-center text-[clamp(3.3rem,14.8vw,14rem)] leading-[0.88] tracking-[-0.015em] whitespace-nowrap text-[#0D0E12] uppercase select-none"
          >
            {HERO_DATA.displayName}
          </h1>
        </div>

        {/* Simple Straightforward Bio Paragraph — Hover (Desktop) or Tap (Mobile) for Funny Version */}
        <div className="relative z-10 mt-6 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className="manga-panel flex flex-col justify-center px-5 py-4 lg:col-span-3">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D92D43] uppercase">
              {HERO_DATA.bioLabel}
            </p>
            <p className="font-anton mt-1 text-2xl text-[#0D0E12] uppercase">Dhanush V.</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            data-manga-pop
            data-cursor="look"
            onClick={() => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playPaperFlip());
              setBioFlipped((v) => !v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setBioFlipped((v) => !v);
              }
            }}
            onMouseEnter={() => import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playHover())}
            className="manga-panel group relative flex min-h-[128px] cursor-pointer flex-col justify-center overflow-hidden p-5 sm:p-6 lg:col-span-9"
          >
            <div className={`w-full pr-0 transition-opacity duration-200 sm:pr-28 ${bioFlipped ? "opacity-0" : "group-hover:opacity-0"}`}>
              <p className="text-[15px] leading-[1.62] font-semibold text-[#0D0E12] sm:text-[16.5px]">
                {HERO_DATA.bioParagraph}
              </p>
            </div>
            <span className={`mt-3 inline-flex self-end border border-[#0D0E12] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#0D0E12] uppercase transition-opacity duration-200 sm:mt-0 sm:absolute sm:right-3 sm:bottom-2.5 ${bioFlipped ? "opacity-0" : "group-hover:opacity-0"}`}>
              <span className="sm:hidden">Tap · Funny Side</span>
              <span className="hidden sm:inline">Hover · Funny Side</span>
            </span>

            {/* Funny Manga Reveal On Paragraph Hover or Mobile Tap */}
            <div className={`pointer-events-none absolute inset-0 flex flex-col justify-center bg-[#0D0E12] px-5 py-4 text-[#FAF8F4] transition-opacity duration-200 sm:px-6 ${bioFlipped ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#E8B04A] uppercase">
                {HERO_DATA.hoverFunnyTitle}
              </p>
              <p className="mt-1.5 text-[14.5px] leading-[1.56] font-semibold text-white sm:text-[16px]">
                {HERO_DATA.hoverFunnyText}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 2 — "ORGANISED CHAOS" (GSAP Flip Mess/Tidy/Stack + Inertia Drag + B&W->Color Hover)
      ===================================================================== */}
      <section className="relative mx-auto mt-8 max-w-[1440px] border-y-[3px] border-[#0D0E12] bg-[#FAF8F4] px-4 py-12 sm:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="overflow-hidden">
            <h2
              data-manga-mask
              className="font-anton text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.95] tracking-[0.01em] text-[#0D0E12] uppercase"
            >
              Organised Chaos
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: "mess", label: "Mess", Icon: Zap },
                { id: "tidy", label: "Tidy", Icon: LayoutGrid },
                { id: "stack", label: "Stack", Icon: Layers },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = collageMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchMode(id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border-[2.5px] border-[#0D0E12] px-4 py-2 font-mono text-xs font-bold uppercase transition hover:-translate-y-0.5 ${
                    active
                      ? "bg-[#D92D43] text-white shadow-[4px_4px_0_#0D0E12]"
                      : "bg-white text-[#0D0E12] shadow-[4px_4px_0_#0D0E12] hover:bg-[#DCE4CC]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
            <span className="manga-sfx ml-2 hidden text-2xl sm:inline-block">POP!</span>
          </div>
        </div>

        <p className="max-w-xl text-[13.5px] font-semibold text-[#222222]">
          Full-color desk &amp; anime collectibles around my workspace — drag freely in Mess mode with release inertia,
          or Flip between <span className="underline decoration-[#D92D43] decoration-2">Mess</span>,{" "}
          <span className="underline decoration-[#D92D43] decoration-2">Tidy</span>, and{" "}
          <span className="underline decoration-[#D92D43] decoration-2">Stack</span>.
        </p>

        {/* Desktop Interactive GSAP Flip Stage */}
        <div
          ref={stage2Ref}
          className={`relative mt-6 hidden min-h-[760px] w-full lg:block ${
            collageMode === "mess"
              ? ""
              : "border-[3px] border-[#0D0E12] bg-white shadow-[8px_8px_0_#0D0E12]"
          }`}
        >
          {CHAOS_OBJECTS.map((item, idx) => {
            const leftPx = (item.mess.xPct / 100) * Math.max(stage2Width - item.widthPx, 0);
            const drag = dragOffsets[item.id] ?? { dx: 0, dy: 0 };

            const tidyCol = idx % 4;
            const tidyRow = Math.floor(idx / 4);
            const colWidth = Math.max(stage2Width - 80, 320) / 4;
            const tidyWidth = Math.min(item.widthPx, item.id === "center-polaroid" ? 148 : 160);
            const tidyLeft = 40 + tidyCol * colWidth + (colWidth - tidyWidth) / 2;
            const tidyTop = 40 + tidyRow * 240;

            const positionStyle: React.CSSProperties =
              collageMode === "mess"
                ? {
                    position: "absolute",
                    left: `${leftPx + drag.dx}px`,
                    top: `${item.mess.yPx + drag.dy}px`,
                    width: `${item.widthPx}px`,
                    zIndex: item.mess.z,
                    transform: `rotate(${item.mess.rot}deg)`,
                  }
                : collageMode === "tidy"
                  ? {
                      position: "absolute",
                      left: `${tidyLeft}px`,
                      top: `${tidyTop}px`,
                      width: `${tidyWidth}px`,
                      zIndex: 12,
                      transform: "rotate(0deg)",
                    }
                  : {
                      position: "absolute",
                      left: `calc(50% + ${item.stack.dx}px)`,
                      top: `calc(50% + ${item.stack.dy}px)`,
                      width: `${Math.min(item.widthPx, 210)}px`,
                      zIndex: item.stack.z,
                      transform: `translate(-50%, -50%) rotate(${item.stack.rot}deg)`,
                    };

            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                onPointerDown={(e) => onPointerDownItem(item.id, e)}
                onPointerMove={onPointerMoveItem}
                onPointerUp={onPointerUpItem}
                style={positionStyle}
                title={item.label}
                data-cursor="look"
                className={`manga-prop select-none transition-transform duration-200 hover:scale-105 ${
                  collageMode === "mess" ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                }`}
              >
                {renderObjectArtwork(item)}
              </div>
            );
          })}
        </div>

        {/* Mobile Simplified Scatter Panel Grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:hidden">
          {CHAOS_OBJECTS.slice(0, 9).map((item) => (
            <div
              key={item.id}
              className="manga-panel manga-color-card flex flex-col items-center justify-center p-3"
            >
              <div className="w-full max-w-[140px]">{renderObjectArtwork(item)}</div>
              <p className="mt-2 font-mono text-[10px] font-bold text-[#0D0E12] uppercase">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          STAGE 3 — PINNED MANGA SHOWCASE ("WHAT I DO FOR THE WEB" + Toji Standing + Resume)
      ===================================================================== */}
      <section ref={stage3TrackRef} className="relative mx-auto max-w-[1440px] px-5 pt-16 lg:h-[240vh] sm:px-9">
        <div className="relative lg:sticky lg:top-0 lg:flex lg:h-[calc(100vh-56px)] lg:flex-col lg:justify-center">
          <div aria-hidden="true" className="manga-speedlines pointer-events-none absolute inset-0 opacity-65" />

          <div className="relative z-10 flex items-end justify-between gap-4 overflow-hidden border-b-[3px] border-[#0D0E12] pb-3">
            <span className="manga-sfx hidden text-3xl sm:inline-block">ZUUN!</span>
            <h2
              ref={stage3HeadingRef}
              className="font-anton text-[clamp(2rem,9.2vw,5.4rem)] leading-[0.94] tracking-[0.01em] text-[#0D0E12] uppercase sm:text-right"
            >
              What I Actually Do
            </h2>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-1 items-center gap-8 lg:mt-10 lg:grid-cols-12">
            {/* Left Changing Manga Caption Panel */}
            <div className="manga-panel -skew-x-1 p-5 lg:col-span-3">
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D92D43] uppercase">
                CORE FOCUS · 0{activeBeatIdx + 1}
              </p>
              <h3 className="font-anton mt-3 text-[clamp(2.3rem,4vw,3.5rem)] leading-[0.96] text-[#0D0E12] uppercase">
                Data,
                <br />
                Systems
                <br />
                &amp; Craft
              </h3>
              <p className="mt-4 border-t-2 border-[#0D0E12] pt-3 font-mono text-[11.5px] font-bold text-[#0D0E12]">
                {STAGE3_BEATS[activeBeatIdx]}
              </p>
            </div>

            {/* Center-Left Working Professional Focus */}
            <div className="manga-panel p-5 lg:col-span-3">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#D92D43] uppercase">
                DAY TO DAY
              </p>
              <p className="mt-3 text-[13.5px] leading-[1.52] font-semibold text-[#111111]">
                As a Technical Coordinator &amp; Developer, I sit between stakeholders, data, and engineering —
                evaluating tools, writing SQL &amp; Python pipelines, and shipping reliable internal web apps.
              </p>
              <p className="mt-3 text-[13.5px] leading-[1.52] font-semibold text-[#111111]">
                Explore the 3D Skills Tower for exact tools and the interactive Journey below for my full path from
                school to college and work.
              </p>
            </div>

            {/* Center-Right: Bold Ink Crest Behind Cutout Character (Grayscale Default -> Color Hover) */}
            <div className="relative flex min-h-[410px] items-center justify-center lg:col-span-4">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <svg
                  ref={stage3GraphicRef}
                  viewBox="0 0 360 360"
                  aria-hidden="true"
                  className="h-[320px] w-[340px] text-[#0D0E12] select-none sm:h-[345px] sm:w-[365px]"
                >
                  <path
                    d="M44 126 C44 52 108 20 194 20 L316 20 L316 102 L182 102 C146 102 126 122 126 154 L126 184 L44 184 Z"
                    fill="currentColor"
                  />
                  <path
                    d="M148 164 L316 164 L316 226 C316 300 256 340 176 340 L148 340 L148 262 L198 262 C230 262 246 244 246 216 L148 216 Z"
                    fill="currentColor"
                  />
                  <circle cx="94" cy="280" r="58" fill="currentColor" />
                </svg>
              </div>
              <div
                ref={stage3PortraitRef}
                data-cursor="look"
                className="manga-cutout group relative z-10 flex items-center justify-center"
              >
                <img
                  src={fullBodySrc}
                  alt={ABOUT_PLACEHOLDER_ASSETS.fullBodyPortrait.alt}
                  className="h-[375px] w-auto object-contain sm:h-[410px]"
                />
                <label className="absolute right-0 bottom-2 inline-flex cursor-pointer items-center gap-1 border-2 border-[#0D0E12] bg-[#FAF8F4] px-2.5 py-1 text-[10px] font-bold text-[#0D0E12] uppercase opacity-0 transition group-hover:opacity-100">
                  <Upload className="h-3 w-3" />
                  <span>Full-Body</span>
                  <input type="file" accept="image/*" onChange={handleUploadImage(setFullBodySrc)} className="hidden" />
                </label>
              </div>
            </div>

            {/* Right Column: Sequential Pop-In Services (01 -> 04) */}
            <div className="space-y-3 lg:col-span-2">
              {RESUME_CRAFT_ITEMS.map((craft, idx) => (
                <div
                  key={craft.num}
                  ref={(el) => {
                    craftRefs.current[idx] = el;
                  }}
                  className="manga-panel px-3 py-2.5 lg:text-right"
                >
                  <div className="flex items-center justify-between gap-2 lg:justify-end">
                    <span className="font-mono text-[10px] font-bold text-[#D92D43]">{craft.tag}</span>
                    <span className="font-anton text-base text-[#0D0E12]">{craft.num}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] font-bold text-[#0D0E12]">{craft.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 4 — "OFF THE SCREEN" (Sticky Manga Panel Title + B&W->Color Halftone Cards)
      ===================================================================== */}
      <section className="mx-auto mt-20 max-w-[1440px] border-t-[3px] border-[#0D0E12] px-5 pt-16 pb-20 sm:mt-24 sm:px-9">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <span className="manga-sfx text-2xl">SHING!</span>
            <div className="mt-2 overflow-hidden">
              <h2
                data-manga-mask
                className="font-anton text-[clamp(2.8rem,5.5vw,4.8rem)] leading-[0.94] tracking-[0.01em] text-[#0D0E12] uppercase"
              >
                Off The Screen
              </h2>
            </div>
            <p className="mt-4 max-w-sm border-l-4 border-[#D92D43] pl-4 text-[14px] leading-[1.6] font-semibold text-[#222222]">
              When I step away from the keyboard, most of my time goes into strength training at the gym, pickup
              basketball and competitive sports, a solid gaming session, or catching up on great anime stories. The
              discipline from training keeps me consistent when solving tough technical problems.
            </p>
            <p className="mt-3 max-w-sm font-mono text-[11px] font-bold tracking-[0.12em] text-[#55565E] uppercase">
              Hover any card to pause on a frame
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:col-span-7">
            {ABOUT_PLACEHOLDER_ASSETS.interests.map((item, cardIdx) => {
              const activeReelIdx = pausedReel === item.num ? 0 : (reelTick + cardIdx) % item.reels.length;
              const skewClass = cardIdx % 2 === 0 ? "-skew-x-1" : "skew-x-1";
              return (
                <article
                  key={item.num}
                  data-manga-pop
                  onMouseEnter={() => setPausedReel(item.num)}
                  onMouseLeave={() => setPausedReel(null)}
                  className={`manga-panel p-4 ${skewClass}`}
                >
                  <div className="flex items-center justify-between border-b-2 border-[#0D0E12] pb-2">
                    <span className="font-anton text-xl text-[#D92D43]">{item.num}</span>
                    <h3 className="font-anton text-lg tracking-wide text-[#0D0E12] uppercase">{item.title}</h3>
                  </div>
                  <p className="mt-2.5 min-h-[42px] text-[13px] leading-[1.42] font-semibold text-[#111111]">
                    {item.voice}
                  </p>
                  <div
                    data-interest-clip
                    data-cursor="look"
                    className="manga-color-card relative mt-3 aspect-[16/10] w-full overflow-hidden border-[2.5px] border-[#0D0E12] bg-[#111111] shadow-[4px_4px_0_#0D0E12]"
                  >
                    {item.reels.map((reelSrc, rIdx) => (
                      <img
                        key={reelSrc}
                        src={reelSrc}
                        alt={item.title}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-100 ${
                          rIdx === activeReelIdx ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Dedicated Personal Paragraph Directly Below Off The Screen — Hover (Desktop) or Tap (Mobile) */}
        <div
          role="button"
          tabIndex={0}
          data-manga-pop
          data-cursor="look"
          onClick={() => {
            import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playPaperFlip());
            setDisciplineFlipped((v) => !v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setDisciplineFlipped((v) => !v);
            }
          }}
          onMouseEnter={() => import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playHover())}
          className="manga-panel group relative mt-14 grid min-h-[140px] cursor-pointer grid-cols-1 items-center gap-6 overflow-hidden bg-white p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className={`transition-opacity duration-200 lg:col-span-3 ${disciplineFlipped ? "opacity-0" : "group-hover:opacity-0"}`}>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D92D43] uppercase">
              OFF THE CLOCK
            </p>
            <h3 className="font-anton mt-1 text-2xl text-[#0D0E12] uppercase sm:text-3xl">
              Same Discipline, Different Arena
            </h3>
          </div>
          <div className={`transition-opacity duration-200 lg:col-span-9 ${disciplineFlipped ? "opacity-0" : "group-hover:opacity-0"}`}>
            <p className="pr-0 text-[14.5px] leading-[1.68] font-semibold text-[#222222] sm:pr-28 sm:text-[15.5px]">
              Whether it&apos;s hitting progressive overload at the gym, running point on the basketball court,
              exploring sharp game mechanics, sketching out creative ideas, or testing new technology stacks after
              hours, everything outside my desk feeds back into how I build. Good systems come from the same habit as
              good training — show up consistently, respect the fundamentals, and keep raising the standard one rep
              at a time.
            </p>
            <span className="mt-3 inline-flex border border-[#0D0E12] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#0D0E12] uppercase sm:mt-0 sm:absolute sm:right-3 sm:bottom-2.5">
              <span className="sm:hidden">Tap · Funny Side</span>
              <span className="hidden sm:inline">Hover · Funny Side</span>
            </span>
          </div>

          {/* Funny Hover / Tap Reveal */}
          <div className={`pointer-events-none absolute inset-0 flex flex-col justify-center bg-[#0D0E12] px-6 py-5 text-[#FAF8F4] transition-opacity duration-200 sm:px-8 ${disciplineFlipped ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#E8B04A] uppercase">
              Real Talk
            </p>
            <p className="mt-1.5 text-[14.5px] leading-[1.6] font-semibold text-white sm:text-[16px]">
              I lift heavy weights so I don&apos;t throw my laptop out the window during debugging. Basketball teaches
              teamwork; losing at ranked games teaches patience. Send iced coffee.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          PAPER AEROPLANE ORIGIN FLIGHT AT THE LAST (ITOM Sky Flight -> Closing)
      ===================================================================== */}
      <AboutSkyPrologue onSkipToClosing={scrollToClosing} />

      {/* =====================================================================
          STAGE 5 — "THAT'S ME, MORE OR LESS" & HARD HALFTONE MANGA FOOTER
      ===================================================================== */}
      <section ref={stage5Ref} className="relative px-5 pt-28 pb-24 text-center sm:pt-36 sm:pb-28">
        <div className="overflow-hidden">
          <h2
            data-manga-mask
            className="font-anton text-[clamp(2.8rem,6.5vw,5.5rem)] leading-[0.96] text-[#0D0E12] uppercase"
          >
            That&apos;s Me, More Or Less
          </h2>
        </div>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-[1.45] font-semibold text-[#222222] sm:text-[17px]">
          The rest is easier over a call. Tell me what you are making.
        </p>
      </section>

      {/* Hard Screentone Halftone Band Divider (No soft gradients) */}
      <div aria-hidden="true" className="manga-halftone h-8 w-full border-y-[3px] border-[#0D0E12]" />

      <footer className="mx-3 mt-4 mb-4 border-[3px] border-[#0D0E12] bg-[#0D0E12] px-6 pt-12 pb-8 text-[#FAF8F4] shadow-[8px_8px_0_#D92D43] sm:mx-6 sm:mb-6 sm:px-14 sm:pt-16">
        <div className="relative overflow-hidden">
          <div
            ref={helloWatermarkRef}
            aria-hidden="true"
            className="font-anton pointer-events-none absolute inset-x-0 bottom-[-14px] text-center text-[clamp(7.5rem,27vw,23rem)] leading-[0.82] tracking-[0.01em] text-white/[0.06] uppercase select-none"
          >
            Hello
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-10 border-b border-white/20 pb-12 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#D92D43] uppercase">
                OPEN TO OPPORTUNITIES
              </p>
              <h2 className="font-anton mt-2 text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.98] text-white uppercase">
                Let&apos;s Work
                <br />
                Together
              </h2>
            </div>

            <div className="lg:text-right">
              <p className="font-mono text-[11px] font-bold text-white/75 uppercase">Email me</p>
              <a
                href={`mailto:${PROFILE.email}`}
                className="font-anton mt-1 block text-[clamp(1.4rem,3vw,2.6rem)] leading-[1.08] tracking-wide text-white transition hover:text-[#DCE4CC]"
              >
                {PROFILE.email}
              </a>
              <p className="mt-2 font-mono text-[11px] text-white/60">I usually reply within a day.</p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-8 py-10 text-[13px] sm:grid-cols-5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">PAGES</p>
              <ul className="mt-3 space-y-2 font-bold text-white/90">
                <li>
                  <button type="button" onClick={exitRoom} className="cursor-pointer hover:text-[#D92D43]">
                    Home (3D Hallway)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerDoorTransition("studio", { fromMenu: true })}
                    className="cursor-pointer hover:text-[#D92D43]"
                  >
                    Skills
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerDoorTransition("gallery", { fromMenu: true })}
                    className="cursor-pointer hover:text-[#D92D43]"
                  >
                    Work
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerDoorTransition("contact", { fromMenu: true })}
                    className="cursor-pointer hover:text-[#D92D43]"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">LIVE BUILDS</p>
              <ul className="mt-3 space-y-2 font-bold text-white/90">
                <li>
                  <a href="https://genmcqai.netlify.app/" target="_blank" rel="noreferrer" className="hover:text-[#D92D43]">
                    GenMCQ AI
                  </a>
                </li>
                <li>
                  <a href="https://chefnet.onrender.com" target="_blank" rel="noreferrer" className="hover:text-[#D92D43]">
                    ChefNet AI
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/ImDhanush-V/SIP-Wise"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#D92D43]"
                  >
                    SIP-Wise
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/ImDhanush-V/Smog-DOG"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#D92D43]"
                  >
                    Smog-DOG
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">SOCIAL</p>
              <ul className="mt-3 space-y-2 font-bold text-white/90">
                {PROFILE.linkedinUrl && (
                  <li>
                    <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[#D92D43]">
                      LinkedIn
                    </a>
                  </li>
                )}
                {PROFILE.githubUrl && (
                  <li>
                    <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[#D92D43]">
                      GitHub
                    </a>
                  </li>
                )}
                <li>
                  <a href={`mailto:${PROFILE.email}`} className="hover:text-[#D92D43]">
                    Email
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">LOCAL TIME</p>
              <p className="mt-3 font-bold text-white">{localClock}</p>
              <p className="mt-1 text-white/50">GMT +5:30</p>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">STATUS</p>
              <p className="mt-3 flex items-center gap-2 font-bold text-white">
                <span className="h-2.5 w-2.5 bg-[#D92D43]" />
                <span>Open for roles &amp; projects</span>
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-6 text-[12px] text-white/75">
            <div className="flex items-center gap-3">
              <img src="./images/dv-logo.svg" alt="DV Logo" className="h-8 w-auto object-contain" />
              <span>© 2026 Dhanush V.</span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="cursor-pointer font-mono text-xs font-bold text-white uppercase transition hover:text-[#D92D43]"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}

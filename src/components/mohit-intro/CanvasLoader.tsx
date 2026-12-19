"use client";

import { useGSAP } from "@gsap/react";
import { Preload, ScrollControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { memo, Suspense, useEffect, useRef, useState } from "react";
import AnimeScrollCaptions from "./AnimeScrollCaptions";
import Hero from "./hero/Hero";
import ProgressLoader from "./ProgressLoader";
import { ScrollHint } from "./ScrollHint";
import ScrollWrapper from "./ScrollWrapper";
import { NIGHT_BG_COLOR, useIntroScrollStore } from "./stores";

const NOISE_OVERLAY_STYLE: React.CSSProperties = {
  backgroundColor: NIGHT_BG_COLOR,
  backgroundBlendMode: "soft-light",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E\")",
  backgroundRepeat: "repeat",
  backgroundSize: "100px",
};

const INTRO_PRELOAD_URLS = [
  "./assets/character/idle-standing-960.webp",
  "./assets/character/pointing-960.webp",
  "./assets/character/presenting-960.webp",
  "./images/editorial/kyoto-lantern.jpg",
  "./images/editorial/tokyo-rain.jpg",
];

/**
 * Memoized R3F Canvas stage — MUST NOT subscribe to scrollProgress or progress state
 * in the same component, otherwise R3F v9's Canvas useEffect re-connects pointer/scroll
 * events back to the outer wrapper div and breaks Drei ScrollControls scrolling.
 * Renders at crisp full native DPR ([1, 2]) without AdaptiveDpr pixelation.
 */
const IntroCanvasStage = memo(function IntroCanvasStage() {
  return (
    <div
      className="base-canvas absolute inset-0 overflow-hidden opacity-0 md:inset-4"
      style={NOISE_OVERLAY_STYLE}
    >
      <Canvas shadows dpr={[1, 2]} style={{ width: "100%", height: "100%" }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.75} />

          <ScrollControls pages={1.85} damping={0.28} maxSpeed={1.65} distance={1} style={{ zIndex: 1 }}>
            <ScrollWrapper>
              <Hero />
            </ScrollWrapper>
          </ScrollControls>

          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
});

interface MohitIntroGateProps {
  onEnterWebsite: () => void;
}

/**
 * Scroll-Only Anime Pre-Entry Gateway:
 * - #111 night background + noise grain + 1rem-inset perimeter ProgressLoader
 * - Stars + volumetric 3D night Clouds + sakura petals + fireflies + protagonist overlook
 * - Scroll plunge through clouds flanked by crisp 3D shrine ledges & anime characters
 * - 3D Shoji-Torii Door & stone floor unlocks & opens -> samurai slash & walking guide
 * - Seamless portal bloom directly into Scene01Hero.
 */
export default function MohitIntroGate({ onEnterWebsite }: MohitIntroGateProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const enteredRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const scrollProgress = useIntroScrollStore((s) => s.scrollProgress);
  const setScrollProgress = useIntroScrollStore((s) => s.setScrollProgress);
  const setIntroLoaded = useIntroScrollStore((s) => s.setIntroLoaded);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const urls = [...INTRO_PRELOAD_URLS];

    let settled = 0;
    const total = urls.length + 1;
    let assetsReady = false;
    let rampDone = false;
    const state = { val: 0 };

    const finishIfReady = () => {
      if (assetsReady && rampDone) {
        setProgress(100);
        setIntroLoaded(true);
      }
    };

    const bump = () => {
      settled += 1;
      if (settled >= total) {
        assetsReady = true;
        finishIfReady();
      }
    };

    urls.forEach((src) => {
      const im = new Image();
      im.onload = bump;
      im.onerror = bump;
      im.src = src;
    });

    fetch("./soria-font.ttf").then(bump).catch(bump);

    const tween = gsap.to(state, {
      val: 100,
      duration: 0.75,
      ease: "power2.inOut",
      onUpdate: () => {
        const cap = assetsReady ? 100 : Math.min(92, Math.round((settled / total) * 92) + 35);
        setProgress(Math.min(cap, Math.round(state.val)));
      },
      onComplete: () => {
        rampDone = true;
        finishIfReady();
      },
    });

    const safety = window.setTimeout(() => {
      assetsReady = true;
      rampDone = true;
      finishIfReady();
    }, 1400);

    return () => {
      tween.kill();
      window.clearTimeout(safety);
    };
  }, [setIntroLoaded]);

  useGSAP(() => {
    if (progress === 100) {
      gsap.to(".base-canvas", { opacity: 1, duration: 0.85, delay: 0.08 });
    }
  }, [progress]);

  // Pure scroll-through entry: crossing the open Shoji door automatically enters the portfolio
  useEffect(() => {
    if (enteredRef.current || progress < 100) return;
    if (scrollProgress >= 0.88) {
      enteredRef.current = true;
      setScrollProgress(0);
      setIntroLoaded(false);
      document.body.style.cursor = "auto";

      if (wrapperRef.current) {
        gsap.to(wrapperRef.current, {
          opacity: 0,
          duration: 0.55,
          ease: "power2.inOut",
          onComplete: onEnterWebsite,
        });
      } else {
        onEnterWebsite();
      }
    }
  }, [onEnterWebsite, progress, scrollProgress, setIntroLoaded, setScrollProgress]);

  const bloomOpacity = Math.max(0, Math.min(1, (scrollProgress - 0.85) / 0.11));

  return (
    <div
      ref={wrapperRef}
      className="fixed inset-0 z-[100] h-[100dvh] w-full overflow-hidden"
      style={{ backgroundColor: NIGHT_BG_COLOR }}
    >
      <div className="relative h-[100dvh]" style={{ backgroundColor: NIGHT_BG_COLOR }}>
        <IntroCanvasStage />
        <ProgressLoader progress={progress} />
      </div>

      {/* Crisp, non-overlapping sequential typography beats (01 & 02 only) */}
      <AnimeScrollCaptions loaded={progress === 100} />

      {/* Warm sakura-moonlight bloom when passing through the Shoji doorway */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          opacity: bloomOpacity,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255, 250, 245, 0.98) 0%, rgba(254, 226, 226, 0.95) 55%, rgba(251, 234, 224, 0.92) 100%)",
        }}
      />

      <ScrollHint loaded={progress === 100} />

      {/* Optional instant skip into main landing stage */}
      {progress >= 90 && (
        <button
          type="button"
          onClick={() => {
            if (enteredRef.current) return;
            enteredRef.current = true;
            setScrollProgress(0);
            setIntroLoaded(false);
            document.body.style.cursor = "auto";
            if (wrapperRef.current) {
              gsap.to(wrapperRef.current, {
                opacity: 0,
                duration: 0.4,
                ease: "power2.inOut",
                onComplete: onEnterWebsite,
              });
            } else {
              onEnterWebsite();
            }
          }}
          className="liquid-pill fixed right-6 bottom-6 z-40 cursor-pointer rounded-full border border-[#d9d6de]/30 bg-[#202020]/70 px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.18em] text-[#f1eee7] uppercase backdrop-blur-md transition hover:border-[#8ea0c2] hover:bg-[#232323]"
        >
          Enter Portfolio →
        </button>
      )}
    </div>
  );
}

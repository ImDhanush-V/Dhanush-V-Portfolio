"use client";

import { useIntroScrollStore } from "./stores";

function computeBeatOpacity(p: number, start: number, end: number): number {
  if (p <= start || p >= end) return 0;
  const fade = 0.05;
  if (p < start + fade) return (p - start) / fade;
  if (p > end - fade) return (end - p) / fade;
  return 1;
}

/**
 * Single crisp cloud-descent editorial beat before entering the Shoji doorway;
 * inside the doorway, the 3D swirling anime words vortex takes over cleanly.
 */
export default function AnimeScrollCaptions({ loaded }: { loaded: boolean }) {
  const scrollProgress = useIntroScrollStore((s) => s.scrollProgress);

  if (!loaded) return null;

  const opacity = computeBeatOpacity(scrollProgress, 0.22, 0.45);
  if (opacity <= 0.01) return null;

  const driftY = (0.335 - scrollProgress) * 40;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-12 z-20 flex justify-center px-6 sm:top-16"
    >
      <div
        className="flex flex-col items-center text-center"
        style={{
          opacity,
          transform: `translate3d(0, ${driftY.toFixed(1)}px, 0)`,
        }}
      >
        <span className="font-sans text-[10px] font-semibold tracking-[0.34em] text-amber-200/90 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-[11px]">
          01 · BEYOND THE CLOUDS
        </span>
        <p className="font-editorial mt-2 text-2xl font-normal tracking-wide text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-4xl lg:text-5xl">
          Where Code Meets Art.
        </p>
      </div>
    </div>
  );
}

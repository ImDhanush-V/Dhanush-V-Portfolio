"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";

const subscribeTouch = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getIsCoarse = () =>
  typeof window !== "undefined" ? window.matchMedia("(pointer: coarse)").matches : true;

const getServerCoarse = () => true;

/**
 * Part 6 Desktop Custom Ink Cursor:
 * - Ink dot that expands into an ember ring over hallway doors (`hoveredDoor`)
 * - Outlined pointer state over buttons / links / interactive controls
 * - Hidden on touch devices, reduced motion, or Lite mode
 */
export default function CustomCursor() {
  const { hoveredDoor } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const liteMode = useStoryStore((s) => s.liteMode);
  const isTouch = useSyncExternalStore(subscribeTouch, getIsCoarse, getServerCoarse);

  const [interactive, setInteractive] = useState(false);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const enabled = !isTouch && !reducedMotion && !liteMode;

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const isControl = Boolean(
        target?.closest("a, button, input, textarea, [role='button'], [data-cursor='look'], .manga-prop")
      );
      setInteractive(isControl);
    };

    const tick = () => {
      curX += (targetX - curX) * 0.25;
      curY += (targetY - curY) * 0.25;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isDoor = Boolean(hoveredDoor);
  const showLook = isDoor || interactive;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[110]"
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-150 ${
          showLook
            ? "h-12 w-12 border-[2.5px] border-[#0D0E12] bg-[#FAF8F4] text-[#0D0E12] shadow-[3px_3px_0_#D92D43]"
            : "h-2.5 w-2.5 border border-[#FAF8F4] bg-[#0D0E12]"
        }`}
      >
        {showLook && (
          <span className="font-anton text-[11px] leading-none tracking-[0.06em] uppercase">
            LOOK!
          </span>
        )}
      </div>
    </div>
  );
}

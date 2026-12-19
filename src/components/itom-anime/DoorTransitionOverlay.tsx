"use client";

import { useEffect } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { HALL_DOOR_META } from "./hallway/hallwayConfig";

/**
 * Unobstructed ITOM Door Fly-Through Veil:
 * - During `align` and `swing`, the overlay stays 100% transparent so the user watches the entire 3D door
 *   handle dip, sawtooth door swing wide into the lit vestibule, and camera glide smoothly through the frame.
 * - During `rush` -> `flash`, gently cross-dissolves a soft paper wash (Sakura Dusk for Letter; Manga Paper for all others)
 *   right at threshold crossing without abrupt black flashes or jarring jumps.
 */
export default function DoorTransitionOverlay() {
  const { doorTransition, abortDoorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  useEffect(() => {
    if (!doorTransition) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        abortDoorTransition();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doorTransition, abortDoorTransition]);

  if (!doorTransition) return null;

  const meta = HALL_DOOR_META.find((d) => d.id === doorTransition.room);
  const label = meta?.label ?? "CHAPTER";
  const isLetter = doorTransition.room === "contact";

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center bg-white/95 transition-opacity duration-400"
      >
        <p className="font-mono text-sm font-bold tracking-[0.2em] text-[#0D0E12] uppercase">{label}</p>
      </div>
    );
  }

  const phase = doorTransition.phase;
  const isCrossing = phase === "flash" || (phase === "rush" && doorTransition.fromMenu);

  return (
    <div
      role="status"
      aria-label={`Entering ${label}`}
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-450 ${
        isCrossing ? "opacity-100" : "opacity-0"
      }`}
      style={{
        backgroundColor: isLetter ? "#2A1B3D" : "#FFFFFF",
      }}
    />
  );
}

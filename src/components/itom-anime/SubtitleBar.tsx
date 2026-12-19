"use client";

import { useEffect, useState } from "react";
import { sceneRuntime } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { getSubtitleForProgress } from "./hallway/hallwayConfig";

/**
 * Part 3.1 / 7.2 Anime Fansub-Style Subtitle Bar:
 * Subscribes directly to `sceneRuntime` and re-renders ONLY when the caption line changes (~6x across entire hall)
 * so WebGL scroll frames stay locked at 60fps with zero React jitter.
 */
export default function SubtitleBar() {
  const { hasEntered, currentRoom, doorTransition, inspectedArtwork } = useItomScene();
  const [line, setLine] = useState(() => getSubtitleForProgress(sceneRuntime.corridorPct));

  useEffect(() => {
    return sceneRuntime.subscribeCorridor((_, pct) => {
      const next = getSubtitleForProgress(pct);
      setLine((prev) => (prev === next ? prev : next));
    });
  }, []);

  if (!hasEntered || currentRoom !== null || doorTransition || inspectedArtwork) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[98px] z-35 flex justify-center px-4 sm:bottom-[108px]"
    >
      <p
        key={line}
        className="font-zen max-w-2xl animate-[fadeIn_0.35s_ease-out] border border-[#0D0E12]/25 bg-[#0D0E12]/82 px-4 py-1 text-center text-sm font-bold tracking-[0.03em] text-[#FAF9F5] shadow-[0_4px_14px_rgba(13,14,18,0.28)] sm:text-base"
      >
        {line}
      </p>
    </div>
  );
}

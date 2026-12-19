"use client";

import { Sparkles } from "lucide-react";
import { useItomScene } from "@/src/context/ItomSceneContext";

/**
 * Fun ITOM-Style Achievement Toast (styled in CodeofSagar `#202020` / `#f1eee7` / `#f472b6` colors).
 */
export default function AchievementToast() {
  const { latestAchievement, unlockedIds } = useItomScene();

  if (!latestAchievement) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-20 left-1/2 z-[85] -translate-x-1/2 animate-bounce"
    >
      <div className="flex items-center gap-3 rounded-full border border-[#f472b6]/60 bg-[#202020]/92 px-5 py-2.5 text-[#f1eee7] shadow-2xl backdrop-blur-xl">
        <Sparkles className="h-4 w-4 text-[#f472b6]" />
        <div className="text-left">
          <p className="font-sans text-[10px] font-semibold tracking-[0.2em] text-[#8ea0c2] uppercase">
            Unlocked · {unlockedIds.length} Discovered
          </p>
          <p className="font-editorial text-sm leading-tight">{latestAchievement.title}</p>
        </div>
      </div>
    </div>
  );
}

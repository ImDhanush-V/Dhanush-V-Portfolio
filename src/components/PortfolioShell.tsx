"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import AchievementToast from "@/src/components/itom-anime/AchievementToast";
import DoorTransitionOverlay from "@/src/components/itom-anime/DoorTransitionOverlay";
import InspectArtworkOverlay from "@/src/components/itom-anime/InspectArtworkOverlay";
import { preloadHallwayAssets } from "@/src/components/itom-anime/hallway/preloadHallwayAssets";
import ItomNavigationUI from "@/src/components/itom-anime/ItomNavigationUI";
import SubtitleBar from "@/src/components/itom-anime/SubtitleBar";
import RoomRouter from "@/src/components/rooms/RoomRouter";
import SemanticFallbackDOM from "@/src/components/seo/SemanticFallbackDOM";
import CustomCursor from "@/src/components/ui/CustomCursor";
import { ItomSceneProvider, type RoomId } from "@/src/context/ItomSceneContext";

const MohitIntroGate = dynamic(() => import("@/src/components/mohit-intro/CanvasLoader"), {
  ssr: false,
});

const ItomAnimeExperience = dynamic(
  () => import("@/src/components/itom-anime/ItomAnimeExperience"),
  { ssr: false }
);

/**
 * Root Application Shell:
 * - Untouchable `MohitIntroGate` loader hands off via `onEnterWebsite`
 * - Adaptive Lite Mode + silent texture preloading
 * - Streams WebGL Skybridge Hallway (paused when DOM Room opens) + accessible DOM rooms
 */
export default function PortfolioShell({ initialRoom = null }: { initialRoom?: RoomId | null }) {
  const setReducedMotion = useStoryStore((s) => s.setReducedMotion);
  const setLiteMode = useStoryStore((s) => s.setLiteMode);
  const hydrateSkyMood = useStoryStore((s) => s.hydrateSkyMood);
  const setPreloaderDone = useStoryStore((s) => s.setPreloaderDone);

  const [introComplete, setIntroComplete] = useState(Boolean(initialRoom));

  useEffect(() => {
    hydrateSkyMood();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    if (cores <= 4 || mem <= 4) setLiteMode(true);

    const preloadTimer = window.setTimeout(() => preloadHallwayAssets(), 350);

    return () => {
      window.clearTimeout(preloadTimer);
      mq.removeEventListener("change", onChange);
    };
  }, [hydrateSkyMood, setReducedMotion, setLiteMode]);

  const handleEnterWebsite = useCallback(() => {
    setPreloaderDone(true);
    setIntroComplete(true);
  }, [setPreloaderDone]);

  if (!introComplete) {
    return <MohitIntroGate onEnterWebsite={handleEnterWebsite} />;
  }

  return (
    <ItomSceneProvider initialRoom={initialRoom}>
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0E0F14] text-[#EDE8DF]">
        <ItomAnimeExperience />
        <ItomNavigationUI />
        <SubtitleBar />
        <InspectArtworkOverlay />
        <RoomRouter />
        <DoorTransitionOverlay />
        <AchievementToast />
        <CustomCursor />
        <SemanticFallbackDOM />
      </div>
    </ItomSceneProvider>
  );
}

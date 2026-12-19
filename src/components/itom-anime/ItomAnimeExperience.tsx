"use client";

import { Preload } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { useItomScene } from "@/src/context/ItomSceneContext";
import EntranceSanctuary from "./EntranceSanctuary";
import InfiniteAnimeCorridor from "./InfiniteAnimeCorridor";
import HallwayWarmup from "./hallway/HallwayWarmup";

/**
 * Pure Black & White Manga Gallery Canvas (ITOM Sketchbook Clarity -> Vivid Color On Hover):
 * - Crisp paper background (#F7F6F2) & balanced studio light so black ink lines, floor planks,
 *   doors, and manga characters stand out with razor sharpness from the very first frame.
 * - Zero heavy multi-pass FBO overhead; pauses render loop when a DOM Room opens.
 */
export default function ItomAnimeExperience() {
  const { currentRoom } = useItomScene();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const isRoomOpen = currentRoom !== null;

  return (
    <div
      className={`fixed inset-0 z-10 h-[100dvh] w-full overflow-hidden transition-all duration-500 ${
        isRoomOpen ? "pointer-events-none scale-[1.03] opacity-20 blur-md" : "opacity-100"
      }`}
    >
      <Canvas
        frameloop={isRoomOpen ? "never" : "always"}
        shadows={false}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.2, 24.5], fov: 56, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.NoToneMapping,
        }}
      >
        <color attach="background" args={[currentRoom === "contact" ? "#2A1B3D" : "#F5F4EF"]} />

        <ambientLight intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[-6, 10, 12]} intensity={0.75} color="#FFFFFF" />

        <Suspense fallback={null}>
          <HallwayWarmup />
          <EntranceSanctuary />
          <InfiniteAnimeCorridor />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}

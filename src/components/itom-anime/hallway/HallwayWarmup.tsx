"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/**
 * Async Shader Pre-Compilation (ITOM pattern):
 * Pre-compiles hallway toon materials, ink outlines, light-shaft shaders, and
 * particle programs once on mount to avoid first-frame hover or door hitching.
 */
export default function HallwayWarmup({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  const compiledRef = useRef(false);

  useEffect(() => {
    if (compiledRef.current) return;
    const id = window.requestAnimationFrame(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context disposed mid-unmount
      }
      compiledRef.current = true;
      onReady?.();
    });
    return () => window.cancelAnimationFrame(id);
  }, [gl, scene, camera, onReady]);

  return null;
}

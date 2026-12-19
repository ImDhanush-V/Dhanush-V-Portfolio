"use client";

import { create } from "zustand";
import type { SkyMood } from "@/src/data/types";

const SKY_STORAGE_KEY = "dhanush-sky-mood";

type CorridorListener = (z: number, pct: number) => void;
const corridorListeners = new Set<CorridorListener>();

/**
 * High-frequency mutable state read directly inside rAF, Three.js shaders,
 * and Canvas 2D petal loops with zero React re-renders per frame.
 */
export const sceneRuntime = {
  scrollProgress: 0,
  heroProgress: 0,
  corridorZ: 10,
  corridorPct: 0,
  skyMood: "sunset" as SkyMood,
  breezeMultiplier: 1.0,
  lanternLit: true,
  perfDegraded: false,
  lenis: null as { scrollTo: (target: string | number, opts?: { offset?: number; immediate?: boolean }) => void } | null,
  setCorridor(z: number, pct: number) {
    this.corridorZ = z;
    this.corridorPct = pct;
    corridorListeners.forEach((cb) => cb(z, pct));
  },
  subscribeCorridor(cb: CorridorListener) {
    corridorListeners.add(cb);
    return () => {
      corridorListeners.delete(cb);
    };
  },
};

function applySkyToDom(mood: SkyMood) {
  sceneRuntime.skyMood = mood;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.sky = mood;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SKY_STORAGE_KEY, mood);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
}

interface StoryState {
  skyMood: SkyMood;
  setSkyMood: (mood: SkyMood) => void;
  hydrateSkyMood: () => void;

  soundEnabled: boolean;
  toggleSound: () => void;

  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;

  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;

  preloaderDone: boolean;
  setPreloaderDone: (v: boolean) => void;

  activeSceneNum: string;
  activeSceneId: string;
  activeInk: "light" | "dark";
  setActiveScene: (num: string, id: string, ink: "light" | "dark") => void;

  breezeLevel: number;
  setBreezeLevel: (val: number) => void;

  lanternLit: boolean;
  toggleLantern: () => void;

  perfDegraded: boolean;
  setPerfDegraded: (v: boolean) => void;

  liteMode: boolean;
  setLiteMode: (v: boolean) => void;
}

export const useStoryStore = create<StoryState>((set) => ({
  skyMood: "sunset",
  setSkyMood: (skyMood) => {
    applySkyToDom(skyMood);
    set({ skyMood });
  },
  hydrateSkyMood: () => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(SKY_STORAGE_KEY) as SkyMood | null;
      if (saved === "day" || saved === "sunset" || saved === "night") {
        applySkyToDom(saved);
        set({ skyMood: saved });
        return;
      }
    } catch {
      // Ignore
    }
    applySkyToDom("sunset");
  },

  soundEnabled: false,
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),

  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),

  preloaderDone: false,
  setPreloaderDone: (preloaderDone) => set({ preloaderDone }),

  activeSceneNum: "01",
  activeSceneId: "hero",
  activeInk: "light",
  setActiveScene: (activeSceneNum, activeSceneId, activeInk) =>
    set((s) =>
      s.activeSceneNum === activeSceneNum && s.activeSceneId === activeSceneId && s.activeInk === activeInk
        ? s
        : { activeSceneNum, activeSceneId, activeInk }
    ),

  breezeLevel: 1.0,
  setBreezeLevel: (breezeLevel) => {
    sceneRuntime.breezeMultiplier = breezeLevel;
    set({ breezeLevel });
  },

  lanternLit: true,
  toggleLantern: () =>
    set((s) => {
      const next = !s.lanternLit;
      sceneRuntime.lanternLit = next;
      return { lanternLit: next };
    }),

  perfDegraded: false,
  setPerfDegraded: (perfDegraded) => {
    sceneRuntime.perfDegraded = perfDegraded;
    set({ perfDegraded });
  },

  liteMode: false,
  setLiteMode: (liteMode) => set({ liteMode }),
}));

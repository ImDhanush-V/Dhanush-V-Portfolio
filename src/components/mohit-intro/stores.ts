"use client";

import { create } from "zustand";

interface PortalStore {
  activePortalId: string | null;
  setActivePortal: (activePortalId: string | null) => void;
}

export const useIntroPortalStore = create<PortalStore>((set) => ({
  activePortalId: null,
  setActivePortal: (activePortalId) => set(() => ({ activePortalId })),
}));

interface ScrollStore {
  scrollProgress: number;
  setScrollProgress: (progress: number) => void;
  introLoaded: boolean;
  setIntroLoaded: (loaded: boolean) => void;
}

export const useIntroScrollStore = create<ScrollStore>((set, get) => ({
  scrollProgress: 0,
  setScrollProgress: (progress) => {
    if (
      Math.abs(get().scrollProgress - progress) > 0.001 ||
      (progress === 0 && get().scrollProgress !== 0)
    ) {
      set(() => ({ scrollProgress: progress }));
    }
  },
  introLoaded: false,
  setIntroLoaded: (introLoaded) => set(() => ({ introLoaded })),
}));

export const NIGHT_BG_COLOR = "#111";

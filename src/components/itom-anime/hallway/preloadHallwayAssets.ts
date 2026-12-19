"use client";

import { useTexture } from "@react-three/drei";

const HALLWAY_PRELOAD_URLS = [
  "./textures/hallway/floor-wood-painted.webp",
  "./textures/hallway/school-wall-painted.webp",
  "./images/quotes/quote-future-horizon.jpg",
  "./images/quotes/quote-self-belief.jpg",
  "./images/quotes/quote-fight-resolve.jpg",
  "./images/quotes/quote-surpass-limits.jpg",
  "./images/wallpapers/wp-monorail.jpg",
  "./images/wallpapers/wp-lightning-ronin.jpg",
  "./images/wallpapers/wp-coastal-train.jpg",
  "./images/wallpapers/wp-sakura-bridge.jpg",
  "./images/gallery/kakejiku-cranes.jpg",
  "./images/gallery/torii-dawn.jpg",
  "./images/gallery/tokyo-bay.jpg",
  "./images/gallery/tatami-studio.jpg",
  "./images/manga/dhanush-avatar.png",
  "./images/manga/cinema-shrine.jpg",
];

let preloaded = false;

export function preloadHallwayAssets() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;
  HALLWAY_PRELOAD_URLS.forEach((url) => {
    try {
      useTexture.preload(url);
    } catch {
      // Non-fatal if preloaded outside Canvas lifecycle
    }
  });
}

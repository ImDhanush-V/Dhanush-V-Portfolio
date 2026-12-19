"use client";

import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { type InspectedArtworkSpec, useItomScene } from "@/src/context/ItomSceneContext";

function InspectArtworkCard({
  artwork,
  onClose,
  onOpenDoor,
}: {
  artwork: InspectedArtworkSpec;
  onClose: () => void;
  onOpenDoor: () => void;
}) {
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setBarsReady(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ boxShadow: `8px 8px 0 ${artwork.accent}` }}
      className="relative w-full max-w-md animate-[fadeIn_0.28s_ease-out] border-3 border-[#0D0E12] bg-[#FAF9F5]/96 p-5 text-[#0D0E12] sm:p-6"
    >
      <div className="flex items-center justify-between border-b-2 border-[#0D0E12]/15 pb-3">
        <div className="flex items-center gap-2">
          <span
            style={{ backgroundColor: artwork.accent }}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 font-zen text-[10px] font-bold tracking-[0.18em] text-[#FFFFFF] uppercase"
          >
            <Sparkles className="h-3 w-3" />
            {artwork.rank}
          </span>
          <span className="font-zen text-[10px] font-bold tracking-[0.14em] text-[#52525B] uppercase">
            ANIME QUOTE &amp; CREDO
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Return painting to wall"
          className="flex h-8 w-8 cursor-pointer items-center justify-center border-2 border-[#0D0E12] bg-[#FFFFFF] text-[#0D0E12] transition hover:bg-[#0D0E12] hover:text-[#FFFFFF]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h3 className="font-anton mt-3 text-2xl leading-tight tracking-[0.02em] uppercase sm:text-3xl">
        {artwork.title}
      </h3>
      <p style={{ color: artwork.accent }} className="font-zen mt-1 text-xs font-bold tracking-[0.06em] uppercase">
        {artwork.subtitle}
      </p>
      <p className="font-zen mt-2 text-xs leading-relaxed text-[#3F3F46] sm:text-sm">
        {artwork.detail}
      </p>

      <div className="mt-4 space-y-2.5 border-y-2 border-[#0D0E12]/15 py-3.5">
        {artwork.metrics.map((m, idx) => (
          <div key={m.label}>
            <div className="flex items-center justify-between font-zen text-[11px] font-bold tracking-[0.08em] uppercase">
              <span className="text-[#27272A]">{m.label}</span>
              <span style={{ color: artwork.accent }}>{m.value}</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden border border-[#0D0E12] bg-[#EAE7DF]">
              <div
                style={{
                  width: barsReady ? `${m.pct}%` : "0%",
                  backgroundColor: artwork.accent,
                  transitionDelay: `${idx * 90}ms`,
                }}
                className="h-full transition-all duration-700 ease-out"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {artwork.tags.map((tag) => (
          <span
            key={tag}
            className="border border-[#0D0E12]/35 bg-[#FFFFFF] px-2.5 py-0.5 font-zen text-[10px] font-bold tracking-[0.1em] text-[#0D0E12] uppercase"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenDoor}
          style={{ backgroundColor: "#0D0E12" }}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border-2 border-[#0D0E12] px-4 py-2.5 font-zen text-xs font-bold tracking-[0.14em] text-[#FAF9F5] uppercase transition hover:-translate-y-0.5"
        >
          <span>Open Related Door</span>
          <ArrowUpRight style={{ color: artwork.accent }} className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer border-2 border-[#0D0E12] bg-[#FFFFFF] px-3.5 py-2.5 font-zen text-[11px] font-bold tracking-[0.12em] text-[#0D0E12] uppercase transition hover:bg-[#0D0E12] hover:text-[#FFFFFF]"
        >
          Close · ESC
        </button>
      </div>
    </div>
  );
}

/**
 * Live Manga Motion-Graphics Overlay shown beside a clicked Corridor Wall Painting:
 * - Animated radial speed-line aura + telemetry KPI bars animating from 0% -> target%
 * - ESC key or backdrop click returns the painting smoothly back to its corridor wall
 */
export default function InspectArtworkOverlay() {
  const { inspectedArtwork, setInspectedArtwork, triggerDoorTransition, currentRoom } = useItomScene();

  useEffect(() => {
    if (!inspectedArtwork) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setInspectedArtwork(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectedArtwork, setInspectedArtwork]);

  if (!inspectedArtwork || currentRoom !== null) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={inspectedArtwork.title}
      onClick={() => setInspectedArtwork(null)}
      className="fixed inset-0 z-45 flex items-end justify-center bg-[#0D0E12]/15 p-4 md:items-center md:justify-end md:pr-10"
    >
      <InspectArtworkCard
        key={inspectedArtwork.id}
        artwork={inspectedArtwork}
        onClose={() => setInspectedArtwork(null)}
        onOpenDoor={() => {
          const target = inspectedArtwork.targetRoom;
          setInspectedArtwork(null);
          triggerDoorTransition(target, { fromMenu: true });
        }}
      />
    </div>
  );
}

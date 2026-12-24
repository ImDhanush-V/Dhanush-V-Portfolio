"use client";

import {
  ArrowUpRight,
  Compass,
  Menu,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { sceneRuntime, useStoryStore } from "@/src/animation/storyStore";
import { type RoomId, useItomScene } from "@/src/context/ItomSceneContext";
import { PROFILE } from "@/src/data/profile";
import { HALL_DOOR_META } from "./hallway/hallwayConfig";

function HallwayProgressDots({
  centeredDoor,
  scrollToDoor,
}: {
  centeredDoor: RoomId | null;
  scrollToDoor: (room: RoomId) => void;
}) {
  const [pctInt, setPctInt] = useState(() => Math.round(sceneRuntime.corridorPct * 100));

  useEffect(() => {
    return sceneRuntime.subscribeCorridor((_, pct) => {
      const rounded = Math.round(pct * 100);
      setPctInt((prev) => (prev === rounded ? prev : rounded));
    });
  }, []);

  const scrollPct = pctInt / 100;

  return (
    <nav
      aria-label="Hallway Doors Progress"
      className="pointer-events-auto flex items-center gap-2.5 border-2 border-[#0E0F14] bg-[#EDE8DF]/95 px-4 py-2 shadow-[4px_4px_0_#0E0F14]"
    >
      {HALL_DOOR_META.map((door) => {
        const isNear = Math.abs(scrollPct - door.scrollPct) < 0.08;
        const isCentered = centeredDoor === door.id;
        return (
          <button
            key={door.id}
            type="button"
            onClick={() => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playClick());
              scrollToDoor(door.id);
            }}
            title={`${door.num} · ${door.label} — ${door.tooltip}`}
            aria-label={`Walk to ${door.label} door`}
            aria-current={isCentered ? "step" : undefined}
            className={`group flex cursor-pointer items-center gap-1.5 px-2 py-1 font-zen text-[11px] font-bold tracking-[0.1em] uppercase transition ${
              isCentered || isNear
                ? "bg-[#0E0F14] text-[#EDE8DF]"
                : "text-[#0E0F14]/75 hover:text-[#0E0F14]"
            }`}
          >
            <span
              style={{
                backgroundColor: isCentered || isNear ? door.accent : "#8A94A6",
              }}
              className="h-2.5 w-2.5 transition-transform group-hover:scale-125"
            />
            <span className="hidden sm:inline">{door.label}</span>
            <span className="sm:hidden">{door.num}</span>
          </button>
        );
      })}
      <span className="ml-1 hidden border-l border-[#0E0F14]/25 pl-2.5 font-zen text-[10px] font-bold text-[#1B2140] md:inline">
        {pctInt}%
      </span>
    </nav>
  );
}

/**
 * Hallway Chrome HUD (Part 3.1 + Part 6):
 * - Top header with DV wordmark, Sound toggle (off by default), Lite mode indicator, and plain 2D Menu drawer
 * - Four clickable bottom Progress Dots matching the 4 doors (clicking travels smoothly along ITOM Z-axis)
 * - Contextual centered-door hint ("Click or press Enter to open") never overlapping progress dots
 */
export default function ItomNavigationUI() {
  const {
    hasEntered,
    markEntered,
    currentRoom,
    hoveredDoor,
    centeredDoor,
    inspectedArtwork,
    scrollToDoor,
    triggerDoorTransition,
    teleportTo,
    unlockedIds,
    doorTransition,
  } = useItomScene();

  const skyMood = useStoryStore((s) => s.skyMood);
  const soundEnabled = useStoryStore((s) => s.soundEnabled);
  const toggleSound = useStoryStore((s) => s.toggleSound);
  const liteMode = useStoryStore((s) => s.liteMode);
  const setLiteMode = useStoryStore((s) => s.setLiteMode);

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Listen for RoomShell "open-menu" event so a single accessible 2D Menu drawer serves the whole site
  useEffect(() => {
    const onOpenMenu = () => setMenuOpen(true);
    window.addEventListener("dv:open-menu", onOpenMenu);
    return () => window.removeEventListener("dv:open-menu", onOpenMenu);
  }, []);

  const handleSoundToggle = async () => {
    const next = !soundEnabled;
    toggleSound();
    const { ambientAudio } = await import("@/src/utils/ambientAudio");
    ambientAudio.setEnabled(next);
    if (next) ambientAudio.setMood(skyMood);
  };

  const activeDoor = centeredDoor ?? hoveredDoor;
  const activeMeta = HALL_DOOR_META.find((d) => d.id === activeDoor);

  return (
    <>
      {/* Hallway Header (hidden when inside DOM RoomShell, which renders its own header) */}
      {currentRoom === null && !doorTransition && (
        <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => teleportTo("corridor")}
            aria-label="Return to Hallway Start"
            className="inline-flex cursor-pointer items-center bg-transparent p-0 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#E63946]"
          >
            <img
              src="./images/dv-logo.svg"
              alt="DV Logo"
              className="h-10 w-auto object-contain sm:h-11"
            />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSoundToggle}
              aria-label={soundEnabled ? "Mute Sound Effects" : "Enable Anime Sound Effects"}
              title={soundEnabled ? "Sound On (click to mute)" : "Enable Anime SFX"}
              className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-[#0E0F14] transition sm:h-10 sm:w-10 ${
                soundEnabled
                  ? "bg-[#D92D43] text-[#FAF8F4] shadow-[3px_3px_0_#0E0F14]"
                  : "bg-[#FAF8F4] text-[#0E0F14] shadow-[3px_3px_0_#0E0F14] hover:bg-[#0E0F14] hover:text-[#FAF8F4]"
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playClick());
                setMenuOpen(true);
              }}
              aria-label="Open Navigation Menu"
              className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#0E0F14] bg-[#0E0F14] px-3.5 py-2 font-zen text-[11px] font-bold tracking-[0.16em] text-[#EDE8DF] uppercase shadow-[3px_3px_0_#FF6A2B] transition hover:bg-[#FF6A2B] hover:text-[#0E0F14]"
            >
              <Menu className="h-3.5 w-3.5" />
              <span>MENU</span>
            </button>
          </div>
        </header>
      )}

      {/* Hallway Footer: Progress Dots (4 Doors) + Centered-Door Hint (never overlapping dots or inspect HUD) */}
      {currentRoom === null && !doorTransition && !inspectedArtwork && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2 px-4">
          {!hasEntered ? (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={markEntered}
                className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#18181B] bg-[#18181B] px-5 py-2.5 font-anton text-sm tracking-[0.08em] text-[#FAF8F4] uppercase shadow-[4px_4px_0_#E05A2B] transition hover:-translate-y-0.5"
              >
                <span>Enter Hallway</span>
                <ArrowUpRight className="h-4 w-4 text-[#E05A2B]" />
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#18181B] bg-[#FAF8F4] px-4 py-2.5 font-zen text-xs font-bold tracking-[0.12em] text-[#18181B] uppercase shadow-[4px_4px_0_#18181B] transition hover:-translate-y-0.5"
              >
                <Compass className="h-4 w-4 text-[#E05A2B]" />
                <span>Menu</span>
              </button>
            </div>
          ) : (
            <>
              {/* Centered / Hovered Door Action Pill or Navigation Hint */}
              <div className="pointer-events-auto mb-1 flex items-center justify-center">
                {activeMeta ? (
                  <button
                    type="button"
                    onClick={() => triggerDoorTransition(activeMeta.id)}
                    style={{ borderColor: activeMeta.accent }}
                    className="inline-flex cursor-pointer items-center gap-2.5 border-2 bg-[#0E0F14]/95 px-4 py-1.5 font-zen text-xs font-bold tracking-[0.12em] text-[#EDE8DF] uppercase shadow-[3px_3px_0_#0E0F14] transition hover:scale-105"
                  >
                    <span
                      style={{ backgroundColor: activeMeta.accent }}
                      className="inline-block h-2 w-2"
                    />
                    <span>{`${activeMeta.label}: Click or press Enter to open`}</span>
                  </button>
                ) : (
                  <p className="border border-[#0E0F14]/40 bg-[#0E0F14]/80 px-3.5 py-1 font-zen text-[11px] font-bold tracking-[0.12em] text-[#EDE8DF] uppercase">
                    Scroll, swipe or use arrow keys
                  </p>
                )}
              </div>

              {/* Part 3.1 Four Progress Dots — click travels directly to that door */}
              <HallwayProgressDots centeredDoor={centeredDoor} scrollToDoor={scrollToDoor} />
            </>
          )}
        </div>
      )}

      {/* Part 6 Plain 2D Accessible Menu Overlay (Reaches every room via door transition) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="fixed inset-0 z-[85] flex items-center justify-center bg-[#0E0F14]/88 p-4 backdrop-blur-md"
          onClick={() => setMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl border-4 border-[#0E0F14] bg-[#EDE8DF] p-6 text-[#0E0F14] shadow-[10px_10px_0_#FF6A2B] sm:p-10"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close Menu"
              className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center border-2 border-[#0E0F14] bg-[#EDE8DF] text-[#0E0F14] hover:bg-[#0E0F14] hover:text-[#EDE8DF]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="font-zen text-[11px] font-bold tracking-[0.22em] text-[#FF6A2B] uppercase">
              Directory · {PROFILE.name}
            </p>
            <h2 className="font-anton mt-1 text-4xl tracking-[0.02em] uppercase sm:text-5xl">
              Four Doors
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {HALL_DOOR_META.map((door) => {
                const isActive = currentRoom === door.id;
                return (
                  <button
                    key={door.id}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      triggerDoorTransition(door.id, { fromMenu: true });
                    }}
                    className={`group flex cursor-pointer flex-col justify-between border-2 border-[#0E0F14] p-4 text-left transition hover:-translate-y-0.5 ${
                      isActive
                        ? "bg-[#0E0F14] text-[#EDE8DF] shadow-[4px_4px_0_#FF6A2B]"
                        : "bg-white text-[#0E0F14] shadow-[4px_4px_0_#0E0F14] hover:bg-[#0E0F14] hover:text-[#EDE8DF]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        style={{ color: door.accent }}
                        className="font-anton text-lg tracking-[0.06em]"
                      >
                        {door.num}
                      </span>
                      <span className="font-zen text-[10px] font-bold tracking-[0.16em] uppercase opacity-75">
                        {isActive ? "Inside" : "Open Door →"}
                      </span>
                    </div>
                    <div className="mt-4">
                      <p className="font-anton text-3xl tracking-[0.02em] uppercase">
                        {door.label}
                      </p>
                      <p className="font-zen mt-1 text-xs opacity-80">{door.tooltip}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#0E0F14]/20 pt-5 font-zen text-xs font-bold">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    teleportTo("entrance");
                  }}
                  className="cursor-pointer underline decoration-[#0E0F14]/40 decoration-2 underline-offset-4 hover:text-[#FF6A2B]"
                >
                  Entrance Gate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    teleportTo("corridor");
                  }}
                  className="cursor-pointer underline decoration-[#FF6A2B] decoration-2 underline-offset-4 hover:text-[#FF6A2B]"
                >
                  Walk the Hallway
                </button>
                <button
                  type="button"
                  onClick={handleSoundToggle}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#0E0F14]/40 bg-white px-2.5 py-1 text-[11px] uppercase hover:border-[#0E0F14]"
                >
                  {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{soundEnabled ? "Sound: On" : "Sound: Off"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLiteMode(!liteMode)}
                  className="cursor-pointer border border-[#0E0F14]/40 bg-white px-2.5 py-1 text-[11px] uppercase hover:border-[#0E0F14]"
                >
                  {liteMode ? "Lite: On" : "Full FX"}
                </button>
                <span className="text-[#8A94A6]">
                  Secrets found: {unlockedIds.length}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="underline decoration-[#0E0F14]/40 underline-offset-4 hover:text-[#FF6A2B]"
                >
                  {PROFILE.email}
                </a>
                {PROFILE.githubUrl && (
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="uppercase hover:text-[#FF6A2B]"
                  >
                    GitHub ↗
                  </a>
                )}
                {PROFILE.linkedinUrl && (
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="uppercase hover:text-[#FF6A2B]"
                  >
                    LinkedIn ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

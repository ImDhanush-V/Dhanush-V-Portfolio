"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import {
  HALL_DOOR_META,
  ROOM_TO_ROUTE,
} from "@/src/components/itom-anime/hallway/hallwayConfig";

export type RoomId = "gallery" | "studio" | "about" | "contact";
export type DoorTransitionPhase = "align" | "swing" | "rush" | "flash" | "titlecard" | "reverse";

export interface DoorTransitionState {
  room: RoomId;
  phase: DoorTransitionPhase;
  fromMenu: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  subtitle: string;
}

export interface InspectedArtworkSpec {
  id: string;
  rank: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: string;
  metrics: { label: string; value: string; pct: number }[];
  tags: string[];
  targetRoom: RoomId;
}

interface ItomSceneContextValue {
  hasEntered: boolean;
  markEntered: () => void;

  currentRoom: RoomId | null;
  enterRoom: (room: RoomId) => void;
  exitRoom: () => void;

  inspectedArtwork: InspectedArtworkSpec | null;
  setInspectedArtwork: (art: InspectedArtworkSpec | null) => void;

  doorTransition: DoorTransitionState | null;
  triggerDoorTransition: (room: RoomId, options?: { fromMenu?: boolean }) => void;
  abortDoorTransition: () => void;

  scrollRequest: { z: number; nonce: number } | null;
  scrollToDoor: (room: RoomId) => void;
  clearScrollRequest: () => void;

  centeredDoor: RoomId | null;
  setCenteredDoor: (room: RoomId | null) => void;

  teleportTo: (room: RoomId | "corridor" | "entrance") => void;

  corridorZ: number;
  setCorridorZ: (z: number) => void;

  hoveredDoor: RoomId | null;
  setHoveredDoor: (room: RoomId | null) => void;

  unlockedIds: string[];
  latestAchievement: AchievementBadge | null;
  unlockAchievement: (id: string, title: string, subtitle: string) => void;
}

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const ItomSceneContext = createContext<ItomSceneContextValue | null>(null);

export function useItomScene() {
  const ctx = useContext(ItomSceneContext);
  if (!ctx) throw new Error("useItomScene must be used inside ItomSceneProvider");
  return ctx;
}

export function ItomSceneProvider({
  children,
  initialRoom = null,
}: {
  children: React.ReactNode;
  initialRoom?: RoomId | null;
}) {
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const [hasEntered, setHasEntered] = useState(Boolean(initialRoom));
  const [currentRoom, setCurrentRoom] = useState<RoomId | null>(initialRoom);
  const [doorTransition, setDoorTransition] = useState<DoorTransitionState | null>(null);
  const [scrollRequest, setScrollRequest] = useState<{ z: number; nonce: number } | null>(null);
  const [centeredDoor, setCenteredDoor] = useState<RoomId | null>(null);
  const [corridorZ, setCorridorZ] = useState(() => {
    const m = initialRoom ? HALL_DOOR_META.find((d) => d.id === initialRoom) : null;
    return m ? m.z : 10;
  });
  const [hoveredDoor, setHoveredDoor] = useState<RoomId | null>(null);
  const [inspectedArtwork, setInspectedArtwork] = useState<InspectedArtworkSpec | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [latestAchievement, setLatestAchievement] = useState<AchievementBadge | null>(null);

  const unlockedRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
  }, []);

  useEffect(() => clearTransitionTimers, [clearTransitionTimers]);

  const unlockAchievement = useCallback((id: string, title: string, subtitle: string) => {
    if (unlockedRef.current.has(id)) return;
    unlockedRef.current.add(id);
    setUnlockedIds(Array.from(unlockedRef.current));
    setLatestAchievement({ id, title, subtitle });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setLatestAchievement(null), 3200);
  }, []);

  const markEntered = useCallback(() => {
    setHasEntered(true);
    unlockAchievement("sanctuary-entry", "Skybridge Awakened", "Entered the 3D Skybridge Corridor");
  }, [unlockAchievement]);

  const syncRoute = useCallback((room: RoomId | null) => {
    if (typeof window === "undefined") return;
    const nextPath = room
      ? `${BASE_PATH}${ROOM_TO_ROUTE[room]}`
      : BASE_PATH
        ? `${BASE_PATH}/`
        : "/";
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ room }, "", nextPath);
    }
  }, []);

  const enterRoom = useCallback(
    (room: RoomId) => {
      setHasEntered(true);
      setCurrentRoom(room);
      const m = HALL_DOOR_META.find((d) => d.id === room);
      if (m) setCorridorZ(m.z);
      syncRoute(room);
      unlockAchievement(`room-${room}`, `Entered ${room.toUpperCase()}`, "Exploring Anime Episode Room");
    },
    [syncRoute, unlockAchievement]
  );

  const abortDoorTransition = useCallback(() => {
    clearTransitionTimers();
    setDoorTransition(null);
  }, [clearTransitionTimers]);

  const triggerDoorTransition = useCallback(
    (room: RoomId, options?: { fromMenu?: boolean }) => {
      if (doorTransition) return;
      clearTransitionTimers();

      const m = HALL_DOOR_META.find((d) => d.id === room);
      if (m) setCorridorZ(m.z);
      const fromMenu = Boolean(options?.fromMenu);

      if (useStoryStore.getState().soundEnabled) {
        import("@/src/utils/ambientAudio").then(({ ambientAudio }) => {
          ambientAudio.playDoorOpen();
          if (room === "contact") ambientAudio.playLetterSwell();
          if (fromMenu) ambientAudio.playWhoosh();
        });
      }

      setHasEntered(true);

      if (reducedMotion) {
        setDoorTransition({ room, phase: "titlecard", fromMenu: true });
        transitionTimersRef.current = [
          window.setTimeout(() => {
            setDoorTransition(null);
            enterRoom(room);
          }, 500),
        ];
        return;
      }

      if (fromMenu) {
        setDoorTransition({ room, phase: "rush", fromMenu: true });
        transitionTimersRef.current = [
          window.setTimeout(() => setDoorTransition({ room, phase: "flash", fromMenu: true }), 180),
          window.setTimeout(() => {
            setDoorTransition(null);
            enterRoom(room);
          }, 560),
        ];
        return;
      }

      // Let 3D align (0.82s) -> door swing open (0.7s) -> straight camera flight into room remain 100% unobstructed,
      // then soft paper wipe only at the threshold (1.95s -> 2.38s) matching ITOM DoorSection.jsx!
      setDoorTransition({ room, phase: "align", fromMenu: false });
      transitionTimersRef.current = [
        window.setTimeout(() => setDoorTransition({ room, phase: "swing", fromMenu: false }), 780),
        window.setTimeout(() => {
          setDoorTransition({ room, phase: "rush", fromMenu: false });
          if (useStoryStore.getState().soundEnabled) {
            import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playWhoosh());
          }
        }, 1350),
        window.setTimeout(() => setDoorTransition({ room, phase: "flash", fromMenu: false }), 1960),
        window.setTimeout(() => {
          setDoorTransition(null);
          enterRoom(room);
        }, 2380),
      ];
    },
    [clearTransitionTimers, doorTransition, enterRoom, reducedMotion]
  );

  const exitRoom = useCallback(() => {
    clearTransitionTimers();
    const prev = currentRoom;
    setCurrentRoom(null);
    syncRoute(null);
    if (prev && !reducedMotion) {
      setDoorTransition({ room: prev, phase: "reverse", fromMenu: true });
      transitionTimersRef.current = [window.setTimeout(() => setDoorTransition(null), 420)];
    }
  }, [clearTransitionTimers, currentRoom, reducedMotion, syncRoute]);

  const scrollToDoor = useCallback((room: RoomId) => {
    const m = HALL_DOOR_META.find((d) => d.id === room);
    if (!m) return;
    setHasEntered(true);
    setCurrentRoom(null);
    setScrollRequest({ z: m.z, nonce: Date.now() });
  }, []);

  const clearScrollRequest = useCallback(() => setScrollRequest(null), []);

  const teleportTo = useCallback(
    (target: RoomId | "corridor" | "entrance") => {
      setInspectedArtwork(null);
      if (target === "entrance") {
        setCurrentRoom(null);
        setHasEntered(false);
        setCorridorZ(10);
        syncRoute(null);
        return;
      }
      if (target === "corridor") {
        setHasEntered(true);
        setCurrentRoom(null);
        setCorridorZ(10);
        setScrollRequest({ z: 10, nonce: Date.now() });
        syncRoute(null);
        return;
      }
      triggerDoorTransition(target, { fromMenu: true });
    },
    [syncRoute, triggerDoorTransition]
  );

  useEffect(() => {
    const onPop = () => {
      let p = window.location.pathname.toLowerCase();
      const baseLower = BASE_PATH.toLowerCase();
      if (baseLower && p.startsWith(baseLower)) {
        p = p.slice(baseLower.length) || "/";
      }
      if (p.startsWith("/episodes")) setCurrentRoom("gallery");
      else if (p.startsWith("/profile")) setCurrentRoom("about");
      else if (p.startsWith("/skills")) setCurrentRoom("studio");
      else if (p.startsWith("/letter")) setCurrentRoom("contact");
      else setCurrentRoom(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const value = useMemo<ItomSceneContextValue>(
    () => ({
      hasEntered,
      markEntered,
      currentRoom,
      enterRoom,
      exitRoom,
      doorTransition,
      triggerDoorTransition,
      abortDoorTransition,
      scrollRequest,
      scrollToDoor,
      clearScrollRequest,
      centeredDoor,
      setCenteredDoor,
      teleportTo,
      corridorZ,
      setCorridorZ,
      hoveredDoor,
      setHoveredDoor,
      inspectedArtwork,
      setInspectedArtwork,
      unlockedIds,
      latestAchievement,
      unlockAchievement,
    }),
    [
      abortDoorTransition,
      centeredDoor,
      clearScrollRequest,
      corridorZ,
      currentRoom,
      doorTransition,
      enterRoom,
      exitRoom,
      hasEntered,
      hoveredDoor,
      inspectedArtwork,
      latestAchievement,
      markEntered,
      scrollRequest,
      scrollToDoor,
      teleportTo,
      triggerDoorTransition,
      unlockAchievement,
      unlockedIds,
    ]
  );

  return <ItomSceneContext.Provider value={value}>{children}</ItomSceneContext.Provider>;
}

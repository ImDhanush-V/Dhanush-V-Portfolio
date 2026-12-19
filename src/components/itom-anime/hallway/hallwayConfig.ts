import type { RoomId } from "@/src/context/ItomSceneContext";

/**
 * ITOM Infinite Segment Geometry:
 * Each repeatable segment is 80 units long (Segment 0: +10 down to -70, Segment 1: -70 down to -150, ...).
 */
export const CORRIDOR_MAX_Z = 10.0;
export const SEGMENT_LENGTH = 80.0;

export function getSegmentFromZ(z: number): number {
  return Math.max(0, Math.floor((CORRIDOR_MAX_Z - z) / SEGMENT_LENGTH));
}

/**
 * Local normalized progress [0..1) inside the current 80-unit corridor loop.
 */
export function zToScrollProgress(z: number): number {
  const raw = Math.max(0, CORRIDOR_MAX_Z - z);
  const inSeg = raw % SEGMENT_LENGTH;
  return inSeg / SEGMENT_LENGTH;
}

export interface HallDoorMeta {
  id: RoomId;
  num: string;
  label: string;
  sub: string;
  tooltip: string;
  sfx: string;
  side: "left" | "right";
  /** World Z in segment 0 (`CORRIDOR_MAX_Z + relZ`) */
  z: number;
  /** Offset from `zStart` inside any 80-unit segment */
  relZ: number;
  scrollPct: number;
  accent: string;
  route: string;
}

export const HALL_DOOR_META: HallDoorMeta[] = [
  {
    id: "gallery",
    num: "01",
    label: "PROJECTS",
    sub: "Selected builds.",
    tooltip: "Live apps, AI & data systems",
    sfx: "DON!",
    side: "left",
    z: -15.6,
    relZ: -25.6,
    scrollPct: 0.265,
    accent: "#E63946",
    route: "/episodes",
  },
  {
    id: "about",
    num: "02",
    label: "PROFILE",
    sub: "Character sheet.",
    tooltip: "Origin story & workspace",
    sfx: "BAM!",
    side: "right",
    z: -29.2,
    relZ: -39.2,
    scrollPct: 0.435,
    accent: "#3A86FF",
    route: "/profile",
  },
  {
    id: "studio",
    num: "03",
    label: "SKILLS",
    sub: "Power levels.",
    tooltip: "Ranks, arsenal & demos",
    sfx: "SHING!",
    side: "left",
    z: -45.2,
    relZ: -55.2,
    scrollPct: 0.635,
    accent: "#FFB703",
    route: "/skills",
  },
  {
    id: "contact",
    num: "04",
    label: "LETTER",
    sub: "Send a message.",
    tooltip: "Some stories start with a hello.",
    sfx: "FUWA...",
    side: "right",
    z: -63.6,
    relZ: -73.6,
    scrollPct: 0.865,
    accent: "#FF6B9D",
    route: "/letter",
  },
];

export interface ScrollSubtitleCue {
  minPct: number;
  maxPct: number;
  line: string;
}

export const SCROLL_SUBTITLES: ScrollSubtitleCue[] = [
  {
    minPct: 0.0,
    maxPct: 0.08,
    line: "A new challenger steps into the Awakened Hall.",
  },
  {
    minPct: 0.08,
    maxPct: 0.25,
    line: "Four gates. Every scroll opens a deeper floor.",
  },
  {
    minPct: 0.25,
    maxPct: 0.4,
    line: "Proof of work. Everything I've shipped.",
  },
  {
    minPct: 0.4,
    maxPct: 0.58,
    line: "Who's behind the keyboard?",
  },
  {
    minPct: 0.58,
    maxPct: 0.8,
    line: "Power levels. No bragging, just rank.",
  },
  {
    minPct: 0.8,
    maxPct: 1.01,
    line: "At the end of the hall, a quiet message awaits.",
  },
];

export function getSubtitleForProgress(pct: number): string {
  const cue = SCROLL_SUBTITLES.find((c) => pct >= c.minPct && pct < c.maxPct);
  return cue ? cue.line : SCROLL_SUBTITLES[SCROLL_SUBTITLES.length - 1].line;
}

export const ROOM_TO_ROUTE: Record<RoomId, string> = {
  gallery: "/episodes",
  about: "/profile",
  studio: "/skills",
  contact: "/letter",
};

export const ROOM_ORDER: RoomId[] = ["gallery", "about", "studio", "contact"];

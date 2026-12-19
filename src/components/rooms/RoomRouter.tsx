"use client";

import dynamic from "next/dynamic";
import { useItomScene } from "@/src/context/ItomSceneContext";
import RoomShell from "./RoomShell";

const EpisodesRoom = dynamic(() => import("./EpisodesRoom"), { ssr: false });
const ProfileRoom = dynamic(() => import("./ProfileRoom"), { ssr: false });
const SkillsRoom = dynamic(() => import("./SkillsRoom"), { ssr: false });
const LetterRoom = dynamic(() => import("./LetterRoom"), { ssr: false });

/**
 * Mounts the active Part 5 DOM room page inside RoomShell cleanly on demand.
 */
export default function RoomRouter() {
  const { currentRoom } = useItomScene();
  if (!currentRoom) return null;

  return (
    <RoomShell room={currentRoom}>
      {currentRoom === "gallery" && <EpisodesRoom />}
      {currentRoom === "about" && <ProfileRoom />}
      {currentRoom === "studio" && <SkillsRoom />}
      {currentRoom === "contact" && <LetterRoom />}
    </RoomShell>
  );
}

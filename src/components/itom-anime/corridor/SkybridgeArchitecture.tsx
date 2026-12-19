"use client";

import { Edges, Sparkles, Text, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HALL_DOOR_META, SEGMENT_LENGTH } from "../hallway/hallwayConfig";
import { createMonoArchMaterial } from "./MangaInkShader";
import type { RoomId } from "@/src/context/ItomSceneContext";

const ANTON_FONT = "./fonts/Anton-Regular.ttf";
const ZEN_FONT = "./fonts/ZenKakuGothicNew-Bold.ttf";

/**
 * Interactive Last Empty Return Gate (`zStart - SEGMENT_LENGTH + 0.5`):
 * - Stays closed at the end of the corridor until clicked (or Enter when centered in front of it)
 * - Clicking swings both handles & double doors open, then launches the camera cleanly back to the corridor start!
 */
function SegmentBarrierDoors({
  zPos,
  corridorH,
  wallX,
  segmentIndex,
}: {
  zPos: number;
  corridorH: number;
  wallX: number;
  segmentIndex: number;
}) {
  const { camera } = useThree();
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const leftHandleRef = useRef<THREE.Group>(null);
  const rightHandleRef = useRef<THREE.Group>(null);
  const isOpenRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);

  const handleOpenAndRestart = () => {
    if (isOpenRef.current || !leftRef.current || !rightRef.current) return;
    isOpenRef.current = true;
    document.body.style.cursor = "auto";
    if (leftHandleRef.current) {
      gsap.to(leftHandleRef.current.rotation, { z: 0.42, duration: 0.16, ease: "power2.out", overwrite: true });
    }
    if (rightHandleRef.current) {
      gsap.to(rightHandleRef.current.rotation, { z: -0.42, duration: 0.16, ease: "power2.out", overwrite: true });
    }
    gsap.to(leftRef.current.rotation, { y: -Math.PI * 0.58, duration: 0.72, delay: 0.08, ease: "power3.out", overwrite: true });
    gsap.to(rightRef.current.rotation, { y: Math.PI * 0.58, duration: 0.72, delay: 0.08, ease: "power3.out", overwrite: true });

    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent("dv:restart-corridor"));
      window.setTimeout(() => {
        isOpenRef.current = false;
        if (leftRef.current) leftRef.current.rotation.y = 0;
        if (rightRef.current) rightRef.current.rotation.y = 0;
        if (leftHandleRef.current) leftHandleRef.current.rotation.z = 0;
        if (rightHandleRef.current) rightHandleRef.current.rotation.z = 0;
      }, 300);
    }, 520);
  };

  useFrame(() => {
    const distZ = camera.position.z - zPos;
    const isNear = distZ >= 1.5 && distZ <= 12.5;
    if (isNear !== nearEnd) setNearEnd(isNear);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && nearEnd && !isOpenRef.current) {
        e.preventDefault();
        handleOpenAndRestart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nearEnd]);

  const doorW = 1.24;
  const doorH = 2.66;
  const floorY = -corridorH / 2;
  const doorY = floorY + doorH / 2;
  const cycleNum = String(segmentIndex + 1).padStart(2, "0");
  const active = hovered || nearEnd;

  return (
    <group position={[0, 0, zPos]}>
      {/* Flanking Segment Side Walls with Editorial Graphic Plaques */}
      {[-2.42, 2.42].map((bx, idx) => (
        <group key={bx} position={[bx, 0, 0]}>
          <mesh>
            <boxGeometry args={[wallX - 1.24, corridorH, 0.12]} />
            <meshBasicMaterial color="#F2F0EA" />
            <Edges color="#0D0E12" lineWidth={1.6} />
          </mesh>
          <mesh position={[0, 0.05, 0.075]}>
            <planeGeometry args={[1.38, 1.85]} />
            <meshBasicMaterial color="#FAF9F5" />
            <Edges color="#0D0E12" lineWidth={1.5} />
          </mesh>
          <Text position={[0, 0.52, 0.09]} font={ZEN_FONT} fontSize={0.072} letterSpacing={0.14} color="#E63946" anchorX="center">
            {idx === 0 ? "01 // CYCLE" : "02 // REPLAY"}
          </Text>
          <Text position={[0, 0.02, 0.09]} font={ANTON_FONT} fontSize={0.22} lineHeight={1.15} textAlign="center" color="#0D0E12" anchorX="center" anchorY="middle">
            {idx === 0 ? "END OF\nCHAPTER\n#" + cycleNum : "OPEN GATE\nTO START\nAGAIN"}
          </Text>
          <Text position={[0, -0.58, 0.09]} font={ZEN_FONT} fontSize={0.062} letterSpacing={0.14} color="#52525B" anchorX="center">
            {idx === 0 ? "CLICK DOOR TO LOOP" : "BACK TO DOOR 01"}
          </Text>
        </group>
      ))}

      {/* Top Transom Beam + Clear Return Prompt */}
      <mesh position={[0, floorY + doorH + (corridorH - doorH) / 2, 0]}>
        <boxGeometry args={[wallX * 2, corridorH - doorH, 0.14]} />
        <meshBasicMaterial color="#EBE8E0" />
        <Edges color="#0D0E12" lineWidth={1.4} />
      </mesh>
      <group position={[0, floorY + doorH + (corridorH - doorH) / 2, 0.09]}>
        <mesh>
          <boxGeometry args={[3.68, 0.64, 0.03]} />
          <meshBasicMaterial color="#0D0E12" />
          <Edges color={active ? "#E63946" : "#0D0E12"} lineWidth={2.0} />
        </mesh>
        <Text position={[0, 0.1, 0.025]} font={ANTON_FONT} fontSize={0.165} letterSpacing={0.04} color="#FFFFFF" anchorX="center" anchorY="middle">
          LAST EMPTY DOOR · RETURN TO START
        </Text>
        <Text position={[0, -0.15, 0.025]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.16} color={active ? "#FFB703" : "#E63946"} anchorX="center" anchorY="middle">
          {active ? "CLICK DOOR OR PRESS ENTER TO BEGIN AGAIN" : "APPROACH & CLICK TO OPEN"}
        </Text>
      </group>

      {active && (
        <Sparkles count={20} scale={[2.4, 2.5, 0.7]} position={[0, doorY, 0.4]} size={2.2} speed={0.5} color="#E63946" />
      )}

      {/* Swinging Clickable Left Leaf */}
      <group ref={leftRef} position={[-doorW, doorY, 0]}>
        <group
          position={[doorW / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenAndRestart();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <mesh>
            <boxGeometry args={[doorW - 0.02, doorH, 0.06]} />
            <meshBasicMaterial color={active ? "#181920" : "#FAF9F5"} />
            <Edges color={active ? "#E63946" : "#0D0E12"} lineWidth={2.4} />
          </mesh>
          {[-0.55, 0.25, 0.85].map((my) => (
            <mesh key={my} position={[0, my, 0.036]}>
              <boxGeometry args={[doorW - 0.14, 0.032, 0.015]} />
              <meshBasicMaterial color={active ? "#E63946" : "#0D0E12"} />
            </mesh>
          ))}
          <Text position={[0, -0.15, 0.045]} font={ANTON_FONT} fontSize={0.14} color={active ? "#FFFFFF" : "#0D0E12"} anchorX="center" anchorY="middle">
            CLICK TO
          </Text>
          <group ref={leftHandleRef} position={[doorW * 0.36, -0.05, 0.055]}>
            <mesh>
              <boxGeometry args={[0.048, 0.44, 0.036]} />
              <meshBasicMaterial color="#E63946" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Swinging Clickable Right Leaf */}
      <group ref={rightRef} position={[doorW, doorY, 0]}>
        <group
          position={[-doorW / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenAndRestart();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <mesh>
            <boxGeometry args={[doorW - 0.02, doorH, 0.06]} />
            <meshBasicMaterial color={active ? "#181920" : "#FAF9F5"} />
            <Edges color={active ? "#E63946" : "#0D0E12"} lineWidth={2.4} />
          </mesh>
          {[-0.55, 0.25, 0.85].map((my) => (
            <mesh key={my} position={[0, my, 0.036]}>
              <boxGeometry args={[doorW - 0.14, 0.032, 0.015]} />
              <meshBasicMaterial color={active ? "#E63946" : "#0D0E12"} />
            </mesh>
          ))}
          <Text position={[0, -0.15, 0.045]} font={ANTON_FONT} fontSize={0.14} color={active ? "#E63946" : "#0D0E12"} anchorX="center" anchorY="middle">
            RESTART
          </Text>
          <group ref={rightHandleRef} position={[-doorW * 0.36, -0.05, 0.055]}>
            <mesh>
              <boxGeometry args={[0.048, 0.44, 0.036]} />
              <meshBasicMaterial color="#E63946" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Pure Black & White Visual Manga Corridor Shell (ITOM Alternate Mirrored Plank Floor + Crisp Sumi Ink Lines):
 * Unlit-crisp contrast (#F7F6F2 paper white + #0D0E12 ink black + #DCD8CE monochrome planks)
 * so hovered doors and wall anime characters pop with vivid anime color against pure B&W ink.
 */
export default function SkybridgeArchitecture({
  zStart,
  wallX,
  corridorH,
  centeredDoor,
  segmentIndex,
}: {
  zStart: number;
  wallX: number;
  corridorH: number;
  centeredDoor: RoomId | null;
  segmentIndex: number;
}) {
  const floorTex = useTexture("./textures/hallway/floor-wood-painted.webp");
  const wallTex = useTexture("./textures/hallway/school-wall-painted.webp");

  const monoMats = useMemo(() => {
    const centerFloor = createMonoArchMaterial({
      map: floorTex,
      darkHex: "#C4C1B8",
      lightHex: "#F2F0EA",
      repeatX: 1,
      repeatY: 1.5,
    });
    const leftFloor = createMonoArchMaterial({
      map: floorTex,
      darkHex: "#A6A39B",
      lightHex: "#E8E5DC",
      repeatX: 1,
      repeatY: 0.28,
      offsetY: 0.08,
    });
    const rightFloor = createMonoArchMaterial({
      map: floorTex,
      darkHex: "#A6A39B",
      lightHex: "#E8E5DC",
      repeatX: 1,
      repeatY: 0.28,
      offsetY: 0.72,
    });
    const monoWall = createMonoArchMaterial({
      map: wallTex,
      darkHex: "#D5D2CA",
      lightHex: "#F8F7F3",
      repeatX: 4,
      repeatY: 1,
    });
    return { centerFloor, leftFloor, rightFloor, monoWall };
  }, [floorTex, wallTex]);

  useEffect(() => {
    return () => {
      monoMats.centerFloor.dispose();
      monoMats.leftFloor.dispose();
      monoMats.rightFloor.dispose();
      monoMats.monoWall.dispose();
    };
  }, [monoMats]);

  const zCenter = zStart - SEGMENT_LENGTH / 2;
  const floorY = -corridorH / 2;
  const ceilingY = corridorH / 2;

  const floorTiles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, idx) => ({
        tileZ: zStart - 5 - idx * 10,
        mirrored: idx % 2 === 1,
      })),
    [zStart]
  );

  const fillerWalls = useMemo(() => {
    const leftSpans: [number, number][] = [
      [zStart, zStart - 23.6],
      [zStart - 27.6, zStart - 53.2],
      [zStart - 57.2, zStart - 80],
    ];
    const rightSpans: [number, number][] = [
      [zStart, zStart - 37.2],
      [zStart - 41.2, zStart - 71.6],
      [zStart - 75.6, zStart - 80],
    ];
    return [
      ...leftSpans.map(([s, e]) => ({ side: "left" as const, z: (s + e) / 2, len: Math.abs(s - e) })),
      ...rightSpans.map(([s, e]) => ({ side: "right" as const, z: (s + e) / 2, len: Math.abs(s - e) })),
    ];
  }, [zStart]);

  return (
    <group>
      {/* ITOM Alternating Mirrored 3-Strip Pure B&W Manga Plank Floor */}
      {floorTiles.map(({ tileZ, mirrored }) => {
        const rotZ = Math.PI / 2 + (mirrored ? Math.PI : 0);
        const sx = mirrored ? -1 : 1;
        return (
          <group key={tileZ}>
            <mesh position={[0, floorY, tileZ]} rotation={[-Math.PI / 2, 0, rotZ]} scale={[sx, 1, 1]} material={monoMats.centerFloor}>
              <planeGeometry args={[10, 4.8]} />
            </mesh>
            <mesh position={[-2.95, floorY, tileZ]} rotation={[-Math.PI / 2, 0, rotZ]} scale={[sx, 1, 1]} material={monoMats.leftFloor}>
              <planeGeometry args={[10, 1.1]} />
            </mesh>
            <mesh position={[2.95, floorY, tileZ]} rotation={[-Math.PI / 2, 0, rotZ]} scale={[sx, 1, 1]} material={monoMats.rightFloor}>
              <planeGeometry args={[10, 1.1]} />
            </mesh>
          </group>
        );
      })}

      {/* Bold Sumi-Ink Manga Walkway Lines */}
      {[-2.4, 2.4].map((rx) => (
        <mesh key={rx} position={[rx, floorY + 0.005, zCenter]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.032, SEGMENT_LENGTH]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
      ))}

      {/* Clean White Paper Ceiling + Bold Manga Architectural Rib Arches */}
      <mesh position={[0, ceilingY, zCenter]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[wallX * 2.04, SEGMENT_LENGTH]} />
        <meshBasicMaterial color="#FAF9F5" />
      </mesh>
      {[0, 12, 24, 36, 48, 60, 72].map((off) => {
        const lz = zStart - off - 4;
        return (
          <group key={`arch-${off}`} position={[0, ceilingY - 0.06, lz]}>
            <mesh>
              <boxGeometry args={[wallX * 2.02, 0.1, 0.18]} />
              <meshBasicMaterial color="#EAE7DF" />
              <Edges color="#0D0E12" lineWidth={1.6} />
            </mesh>
          </group>
        );
      })}

      {/* Crisp Paper-White Manga Panel Walls + Deep Ink Baseboards */}
      {fillerWalls.map((seg, i) => (
        <group
          key={`fw-${i}`}
          position={[seg.side === "left" ? -wallX : wallX, 0, seg.z]}
          rotation={[0, seg.side === "left" ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <mesh material={monoMats.monoWall}>
            <planeGeometry args={[seg.len, corridorH]} />
          </mesh>
          {/* Ink Baseboard */}
          <mesh position={[0, -corridorH / 2 + 0.08, 0.015]}>
            <planeGeometry args={[seg.len, 0.16]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          {/* Top Manga Panel Gutter Border */}
          <mesh position={[0, corridorH / 2 - 0.06, 0.015]}>
            <planeGeometry args={[seg.len, 0.05]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
        </group>
      ))}

      {/* Clear Overhead Manga Section Headings positioned directly above each Doorway */}
      {HALL_DOOR_META.map((door) => {
        const isCurrent = centeredDoor === door.id;
        return (
          <group key={`heading-${zStart}-${door.id}`} position={[0, ceilingY - 0.54, zStart + door.relZ + 0.2]}>
            <mesh>
              <boxGeometry args={[2.38, 0.48, 0.06]} />
              <meshBasicMaterial color={isCurrent ? "#0D0E12" : "#FFFFFF"} />
              <Edges color={isCurrent ? door.accent : "#0D0E12"} lineWidth={2.0} />
            </mesh>
            <Text position={[0, 0.07, 0.04]} font={ANTON_FONT} fontSize={0.18} color={isCurrent ? "#FFFFFF" : "#0D0E12"} anchorX="center" anchorY="middle">
              {`CHAPTER ${door.num} · ${door.label}`}
            </Text>
            <Text position={[0, -0.12, 0.04]} font={ZEN_FONT} fontSize={0.064} letterSpacing={0.14} color={isCurrent ? door.accent : "#52525B"} anchorX="center" anchorY="middle">
              {door.sub.toUpperCase()}
            </Text>
          </group>
        );
      })}

      <SegmentBarrierDoors zPos={zStart - SEGMENT_LENGTH + 0.5} corridorH={corridorH} wallX={wallX} segmentIndex={segmentIndex} />
    </group>
  );
}

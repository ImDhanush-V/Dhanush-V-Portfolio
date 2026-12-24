"use client";

import { Edges, Sparkles, Text, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Observer } from "gsap/all";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { sceneRuntime, useStoryStore } from "@/src/animation/storyStore";
import { type RoomId, useItomScene } from "@/src/context/ItomSceneContext";
import CorridorGuardians3D from "./corridor/CorridorGuardians3D";
import { createMangaRevealMaterial } from "./corridor/MangaInkShader";
import SkybridgeArchitecture from "./corridor/SkybridgeArchitecture";
import { useHallwayEmbersResources } from "./hallway/HallwayMaterials";
import {
  CORRIDOR_MAX_Z,
  getSegmentFromZ,
  HALL_DOOR_META,
  type HallDoorMeta,
  SEGMENT_LENGTH,
  zToScrollProgress,
} from "./hallway/hallwayConfig";

gsap.registerPlugin(Observer);

const ANTON_FONT = "./fonts/Anton-Regular.ttf";
const ZEN_FONT = "./fonts/ZenKakuGothicNew-Bold.ttf";

const WALL_X_OUTER = 3.55;
const WALL_X_INNER = 1.75;
const DOOR_Z_SPAN = 4.0;
const CORRIDOR_H = 3.85;
const WALL_LENGTH = Math.sqrt((WALL_X_OUTER - WALL_X_INNER) ** 2 + DOOR_Z_SPAN ** 2);

const DOOR_ART_MAP: Record<RoomId, string> = {
  gallery: "./images/wallpapers/wp-monorail.jpg",
  about: "./images/wallpapers/wp-coastal-train.jpg",
  studio: "./images/wallpapers/wp-lightning-ronin.jpg",
  contact: "./images/wallpapers/wp-sakura-bridge.jpg",
};

const VESTIBULE_ART_MAP: Record<RoomId, string> = {
  gallery: "./images/gallery/tokyo-bay.jpg",
  about: "./images/gallery/tatami-studio.jpg",
  studio: "./images/wallpapers/wp-lightning-ronin.jpg",
  contact: "./images/manga/cinema-shrine.jpg",
};

function easeOutQuad(t: number) {
  return t * (2 - t);
}

/**
 * Repeating Segment Welcome Trio (`HeroText.jsx` + `Avatar.jsx` dodge + floating `Doodles.jsx`):
 * Renders inside EVERY corridor segment (`zStart - 5.8`) with an incrementing Loop badge (`#00`, `#01`, `#02`...)
 * so infinite scrolling genuinely opens into a fresh new entry every time you pass the end doors.
 */
function SplittingWelcomeAndAvatar({ zStart, segmentIndex }: { zStart: number; segmentIndex: number }) {
  const { camera } = useThree();
  const avatarTex = useTexture("./images/manga/dhanush-avatar.png");
  useEffect(() => {
    avatarTex.colorSpace = THREE.SRGBColorSpace;
  }, [avatarTex]);

  const avatarMat = useMemo(
    () =>
      createMangaRevealMaterial({
        map: avatarTex,
        accent: "#E63946",
        transparent: true,
        alphaTest: 0.14,
      }),
    [avatarTex]
  );
  useEffect(() => () => avatarMat.dispose(), [avatarMat]);

  const refs = useRef<(THREE.Object3D | null)[]>([]);
  const avatarGroupRef = useRef<THREE.Group>(null);
  const airplaneRef = useRef<THREE.Group>(null);
  const split = useRef(0);
  const dodgeX = useRef(0);
  const [avatarHovered, setAvatarHovered] = useState(false);

  const welcomeZ = zStart - 5.8;
  const avatarZ = zStart - 5.2;

  const chars = useMemo(
    () => [
      { ch: "W", x: -1.62, dir: -1.5 },
      { ch: "E", x: -1.08, dir: -1.0 },
      { ch: "L", x: -0.54, dir: -0.5 },
      { ch: "C", x: 0.0, dir: 0.0 },
      { ch: "O", x: 0.54, dir: 0.5 },
      { ch: "M", x: 1.08, dir: 1.0 },
      { ch: "E", x: 1.62, dir: 1.5 },
    ],
    []
  );

  useFrame((state, dt) => {
    const safeDt = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    const dist = camera.position.z - welcomeZ;

    // 1. Letter parting around camera
    const tSplit =
      dist > 0 && dist < 4.5 ? (4.5 - dist) / 4.5 : dist <= 0 && dist > -3.0 ? (dist + 3.0) / 3.0 : 0;
    split.current = THREE.MathUtils.damp(split.current, easeOutQuad(Math.max(0, tSplit)) * 1.15, 6, safeDt);
    chars.forEach((c, idx) => {
      const obj = refs.current[idx];
      if (!obj) return;
      obj.position.x = c.x + c.dir * split.current;
      obj.position.y = 0.28 + Math.sin(t * 1.2 + idx * 0.45) * 0.02;
    });

    // 2. Floating paper airplane doodle beside WELCOME
    if (airplaneRef.current) {
      airplaneRef.current.position.y = 1.12 + Math.sin(t * 1.4 + segmentIndex) * 0.06;
      airplaneRef.current.rotation.z = Math.sin(t * 1.1 + segmentIndex) * 0.12 - 0.14;
    }

    // 3. ITOM Avatar horizontal dodge cleanly on the RIGHT side (never overlaps WELCOME typography!)
    const dAvatar = camera.position.z - avatarZ;
    let targetDodge = 0;
    if (dAvatar > 0 && dAvatar < 3.4) {
      targetDodge = 1.08 * easeOutQuad((3.4 - dAvatar) / 3.4);
    } else if (dAvatar <= 0 && dAvatar > -2.4) {
      targetDodge = 1.08 * easeOutQuad((dAvatar + 2.4) / 2.4);
    }
    dodgeX.current = THREE.MathUtils.lerp(dodgeX.current, targetDodge, 0.08);

    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.x = 1.88 + dodgeX.current;
      avatarGroupRef.current.position.y = -0.82 + Math.sin(t * 2.0 + segmentIndex) * 0.025;
      avatarGroupRef.current.rotation.y = THREE.MathUtils.damp(
        avatarGroupRef.current.rotation.y,
        -0.24 - dodgeX.current * 0.14 + state.pointer.x * 0.1,
        5,
        safeDt
      );
    }

    const nearColor = (dAvatar < 7.5 && dAvatar > -3.5) || avatarHovered ? 1.0 : 0.0;
    avatarMat.uniforms.uProgress.value = THREE.MathUtils.damp(
      avatarMat.uniforms.uProgress.value,
      nearColor,
      4.5,
      safeDt
    );
  });

  const loopLabel = `#${String(segmentIndex).padStart(2, "0")}`;

  return (
    <group>
      <group position={[0, 0.28, welcomeZ]}>
        {/* Segment Index Pill (#00, #01, #02... just like ITOM) */}
        <group position={[1.75, 0.92, 0.04]}>
          <mesh>
            <boxGeometry args={[0.64, 0.24, 0.02]} />
            <meshBasicMaterial color={segmentIndex > 0 ? "#0D0E12" : "#FFFFFF"} />
            <Edges color={segmentIndex > 0 ? "#E63946" : "#0D0E12"} lineWidth={1.4} />
          </mesh>
          <Text position={[0, 0, 0.02]} font={ANTON_FONT} fontSize={0.11} color={segmentIndex > 0 ? "#FFFFFF" : "#0D0E12"} anchorX="center" anchorY="middle">
            {`ARC ${loopLabel}`}
          </Text>
        </group>

        {chars.map((c, idx) => (
          <Text
            key={`${c.ch}-${idx}`}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            position={[c.x, 0.28, 0]}
            font={ANTON_FONT}
            fontSize={0.68}
            color="#0D0E12"
            outlineWidth={0.02}
            outlineColor="#FFFFFF"
            anchorX="center"
            anchorY="middle"
          >
            {c.ch}
          </Text>
        ))}
        <Text position={[0, -0.32, 0.05]} font={ZEN_FONT} fontSize={0.108} letterSpacing={0.22} color="#E63946" anchorX="center">
          {segmentIndex === 0 ? "CREATIVE & DATA DEVELOPER · DHANUSH V." : `INFINITE ARCHIVE LOOP ${loopLabel} · KEEP EXPLORING`}
        </Text>

        {/* Minimal Ink Origami Doodles around WELCOME (ITOM Doodles rhythm) */}
        <group ref={airplaneRef} position={[-1.45, 1.12, 0.15]} rotation={[0.1, 0.35, -0.14]}>
          <mesh position={[-0.08, 0, 0]} rotation={[Math.PI / 2, 0.22, 0.3]}>
            <coneGeometry args={[0.09, 0.3, 3]} />
            <meshBasicMaterial color="#FFFFFF" />
            <Edges color="#0D0E12" />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[Math.PI / 2, -0.22, -0.3]}>
            <coneGeometry args={[0.09, 0.3, 3]} />
            <meshBasicMaterial color="#EAE7DF" />
            <Edges color="#0D0E12" />
          </mesh>
        </group>
      </group>

      {/* Standing Protagonist Avatar far RIGHT beside WELCOME (keeps headings 100% clear) */}
      <group
        ref={avatarGroupRef}
        position={[1.88, -0.82, avatarZ]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setAvatarHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setAvatarHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh material={avatarMat}>
          <planeGeometry args={[0.92, 2.24]} />
        </mesh>
        {avatarHovered && (
          <group position={[0, 1.32, 0.06]}>
            <mesh>
              <boxGeometry args={[1.45, 0.28, 0.03]} />
              <meshBasicMaterial color="#0D0E12" />
              <Edges color="#E63946" lineWidth={1.6} />
            </mesh>
            <Text position={[0, 0, 0.025]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.14} color="#FFFFFF" anchorX="center" anchorY="middle">
              YO! PICK ANY DOOR OR WALL FRAME →
            </Text>
          </group>
        )}
      </group>
    </group>
  );
}

/**
 * Exact ITOM Sawtooth Door + Real `THREE.ShapeGeometry` Cutout Doorway + Glowing 3D Vestibule:
 * - Brush-stroke organic reveal shader (`createMangaRevealMaterial`) wipes B&W ink -> full movie color
 * - Lifting sawtooth door swings INWARD (`+0.55π`) into the cutout 3D vestibule hole on click,
 *   while camera smoothly aligns -> presses handle -> flies straight into the lit vestibule!
 */
function SawtoothDoor({
  spec,
  worldZ,
  triggerDoorTransition,
}: {
  spec: HallDoorMeta;
  worldZ: number;
  triggerDoorTransition: (room: RoomId) => void;
}) {
  const { camera } = useThree();
  const { setHoveredDoor, centeredDoor, doorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const artTex = useTexture(DOOR_ART_MAP[spec.id]);
  const vestibuleTex = useTexture(VESTIBULE_ART_MAP[spec.id]);
  useEffect(() => {
    artTex.colorSpace = THREE.SRGBColorSpace;
    vestibuleTex.colorSpace = THREE.SRGBColorSpace;
  }, [artTex, vestibuleTex]);

  const panelMat = useMemo(
    () => createMangaRevealMaterial({ map: artTex, accent: spec.accent }),
    [artTex, spec.accent]
  );
  useEffect(() => () => panelMat.dispose(), [panelMat]);

  const [hovered, setHovered] = useState(false);
  const pivotGroupRef = useRef<THREE.Group>(null);
  const liftGroupRef = useRef<THREE.Group>(null);
  const doorPivotRef = useRef<THREE.Group>(null);
  const handleRef = useRef<THREE.Group>(null);
  const signRef = useRef<THREE.Group>(null);
  const tiltRef = useRef(0.02);

  const isActive = hovered || centeredDoor === spec.id;
  const isLeft = spec.side === "left";
  const isTransitioning =
    doorTransition?.room === spec.id &&
    !doorTransition.fromMenu &&
    Math.abs(camera.position.z - worldZ) < 12;

  const w = 1.54;
  const h = 2.48;
  const holeOffsetY = -0.58;

  // Real cutout hole geometry behind the door (`THREE.ShapeGeometry` per ITOM `DoorSection.jsx`)
  const wallWithHoleGeom = useMemo(() => {
    const shape = new THREE.Shape();
    const halfW = WALL_LENGTH / 2;
    const halfH = CORRIDOR_H / 2;
    shape.moveTo(-halfW, -halfH);
    shape.lineTo(halfW, -halfH);
    shape.lineTo(halfW, halfH);
    shape.lineTo(-halfW, halfH);
    shape.closePath();

    const hole = new THREE.Path();
    const hw = (w - 0.08) / 2;
    const hh = (h - 0.08) / 2;
    hole.moveTo(-hw, holeOffsetY - hh);
    hole.lineTo(hw, holeOffsetY - hh);
    hole.lineTo(hw, holeOffsetY + hh);
    hole.lineTo(-hw, holeOffsetY + hh);
    hole.closePath();
    shape.holes.push(hole);

    return new THREE.ShapeGeometry(shape);
  }, [w, h, holeOffsetY]);

  useEffect(() => () => wallWithHoleGeom.dispose(), [wallWithHoleGeom]);

  useEffect(() => {
    gsap.to(panelMat.uniforms.uProgress, {
      value: isActive || isTransitioning ? 1.0 : 0.0,
      duration: isActive ? 0.65 : 0.45,
      ease: "power2.out",
      overwrite: true,
    });
  }, [isActive, isTransitioning, panelMat]);

  const pivotX = isLeft ? -WALL_X_OUTER : WALL_X_OUTER;
  const wallOffsetX = isLeft ? WALL_LENGTH / 2 : -WALL_LENGTH / 2;

  // Exact ITOM DoorSection.jsx Align -> Handle Press -> Swing Open into Cutout -> Straight Fly-Through
  useEffect(() => {
    if (!isTransitioning) return;

    const tl = gsap.timeline();
    const perspCam = camera as THREE.PerspectiveCamera;
    const alignX = isLeft ? 0.65 : -0.65;
    const alignZ = worldZ + 2.35;
    const doorCenterX = isLeft ? -2.45 : 2.45;
    const dx = doorCenterX - alignX;
    const dz = worldZ - alignZ;
    // Right-handed Y-rotation aiming local -Z dead-center at (doorCenterX, worldZ)
    const lookY = Math.atan2(-dx, -dz);

    // Step 1: Smooth weight-eased alignment aiming squarely at the sawtooth door center
    tl.to(camera.position, { x: alignX, z: alignZ, y: 0.14, duration: 0.82, ease: "power2.inOut" }, 0);
    tl.to(camera.rotation, { y: lookY, x: 0, z: 0, duration: 0.82, ease: "power2.inOut" }, 0);

    // Step 2: Handle dips cleanly, then door swings wide into the illuminated 3D vestibule (0.7s)
    if (handleRef.current) {
      tl.to(handleRef.current.rotation, { z: -0.42, duration: 0.15, ease: "power2.out" }, 0.78);
    }
    if (doorPivotRef.current) {
      tl.to(doorPivotRef.current.rotation, { y: Math.PI * 0.58, duration: 0.7, ease: "power2.out" }, 0.88);
    }

    // Step 3: Smooth straight camera flight right through the centered doorway into the room
    const len = Math.hypot(dx, dz) || 1;
    const stepForward = len + 1.15;
    tl.to(
      camera.position,
      {
        x: alignX + (dx / len) * stepForward,
        z: alignZ + (dz / len) * stepForward,
        duration: 1.05,
        ease: "power2.inOut",
      },
      1.32
    );
    tl.to(
      perspCam,
      { fov: 62, duration: 0.65, ease: "power2.inOut", onUpdate: () => perspCam.updateProjectionMatrix() },
      1.32
    );

    const dp = doorPivotRef.current;
    const hr = handleRef.current;
    return () => {
      tl.kill();
      perspCam.fov = 56;
      perspCam.updateProjectionMatrix();
      if (dp) dp.rotation.y = 0;
      if (hr) hr.rotation.z = 0;
    };
  }, [camera, isLeft, isTransitioning, worldZ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    panelMat.uniforms.uTime.value = state.clock.elapsedTime;
    const dist = Math.abs(camera.position.z - worldZ);

    const prox = dist < 15 ? Math.min(1, (15 - dist) / 12) : 0;
    const easedProx = prox * (2 - prox);

    if (pivotGroupRef.current) {
      const targetTilt = isTransitioning ? 0.38 : 0.02 + 0.36 * easedProx;
      tiltRef.current = THREE.MathUtils.lerp(tiltRef.current, targetTilt, 1 - Math.pow(0.06, dt * 6));

      const baseDir = isLeft ? 1 : -1;
      const tiltDir = isLeft ? -1 : 1;
      const rot = (Math.PI / 2) * baseDir + tiltRef.current * tiltDir;
      pivotGroupRef.current.rotation.y = rot;

      const sinRot = Math.abs(Math.sin(rot));
      const exactScale = sinRot > 0.1 ? (DOOR_Z_SPAN - 0.01) / (WALL_LENGTH * sinRot) : 1;
      pivotGroupRef.current.scale.set(THREE.MathUtils.clamp(exactScale, 0.85, 1.08), 1, 1);
    }

    if (liftGroupRef.current && !isTransitioning) {
      const targetLift = easedProx * 0.14 + (hovered ? 0.04 : 0);
      liftGroupRef.current.position.y = holeOffsetY + THREE.MathUtils.damp(liftGroupRef.current.position.y - holeOffsetY, targetLift, 6, dt);
    }

    if (doorPivotRef.current && !isTransitioning) {
      // Gentle inward crack-ajar preview on hover (matching ITOM's +/-0.05..0.08 rad peek)
      const ajar = isActive ? 0.08 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.damp(doorPivotRef.current.rotation.y, ajar, 7, dt);
    }

    if (handleRef.current && !isTransitioning) {
      handleRef.current.rotation.z = THREE.MathUtils.damp(handleRef.current.rotation.z, hovered ? -0.14 : 0, 8, dt);
    }

    if (signRef.current) {
      signRef.current.scale.setScalar(THREE.MathUtils.damp(signRef.current.scale.x, isActive ? 1.06 : 1.0, 8, dt));
    }
  });

  return (
    <group ref={pivotGroupRef} position={[pivotX, 0, worldZ + DOOR_Z_SPAN / 2]}>
      <group position={[wallOffsetX, 0, 0]}>
        {/* Cutout Manga Sawtooth Wall with real doorway hole (`ShapeGeometry`) */}
        <mesh geometry={wallWithHoleGeom} position={[0, 0, 0]}>
          <meshBasicMaterial color="#F2F0EA" side={THREE.DoubleSide} />
        </mesh>

        {/* Ink Baseboard & Top Trim on Door Wall */}
        <mesh position={[0, -CORRIDOR_H / 2 + 0.08, 0.01]}>
          <planeGeometry args={[WALL_LENGTH, 0.16]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>

        {/* Ground Accent Halo revealed when door approaches */}
        <mesh position={[0, -CORRIDOR_H / 2 + 0.02, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 0.45, 0.55]} />
          <meshBasicMaterial color={isActive ? spec.accent : "#0D0E12"} transparent opacity={isActive ? 0.55 : 0.14} />
        </mesh>

        {/* Lit 3D Vestibule Room recessed behind the cutout hole (-Z local) */}
        <group position={[0, holeOffsetY, -1.6]}>
          {/* Back wall with glowing movie key art waiting inside */}
          <mesh position={[0, 0, -1.4]}>
            <planeGeometry args={[w + 0.35, h + 0.15]} />
            <meshBasicMaterial color="#101219" />
          </mesh>
          <mesh position={[0, 0, -1.36]}>
            <planeGeometry args={[w * 0.92, h * 0.86]} />
            <meshBasicMaterial map={vestibuleTex} />
          </mesh>
          {/* Vestibule side walls & floor */}
          <mesh position={[-w / 2 - 0.14, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.9, h + 0.15]} />
            <meshBasicMaterial color="#181A24" />
          </mesh>
          <mesh position={[w / 2 + 0.14, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[2.9, h + 0.15]} />
            <meshBasicMaterial color="#181A24" />
          </mesh>
          <mesh position={[0, -h / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w + 0.3, 2.9]} />
            <meshBasicMaterial color={spec.accent} transparent opacity={0.22} />
          </mesh>
          <mesh position={[0, h / 2 + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w + 0.3, 2.9]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
        </group>

        {/* Lifting Sawtooth Door Leaf (swings INWARD into the vestibule on open) */}
        <group ref={liftGroupRef} position={[0, holeOffsetY, 0.02]}>
          <group ref={doorPivotRef} position={[-w / 2, 0, 0.02]}>
            <group
              position={[w / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                triggerDoorTransition(spec.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(true);
                setHoveredDoor(spec.id);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setHovered(false);
                setHoveredDoor(null);
                document.body.style.cursor = "auto";
              }}
            >
              {/* Crisp Manga Paper Door Frame + Ink Border */}
              <mesh>
                <boxGeometry args={[w, h, 0.06]} />
                <meshBasicMaterial color={isActive ? "#181920" : "#FAF9F5"} />
                <Edges color={isActive ? spec.accent : "#0D0E12"} lineWidth={isActive ? 3.0 : 2.2} />
              </mesh>

              {/* High-Contrast B&W Manga Panel -> Full Color Organic Brush Reveal */}
              <mesh position={[0, 0, 0.038]} material={panelMat}>
                <planeGeometry args={[w - 0.16, h - 0.18]} />
              </mesh>

              {/* Rotatable Architectural Door Lever */}
              <group ref={handleRef} position={[w * 0.39, -0.05, 0.058]}>
                <mesh>
                  <boxGeometry args={[0.055, 0.42, 0.036]} />
                  <meshBasicMaterial color={isActive ? spec.accent : "#0D0E12"} />
                </mesh>
              </group>
            </group>
          </group>

          {isActive && !reducedMotion && (
            <Sparkles count={24} scale={[2.2, 2.6, 0.8]} position={[0, 0, 0.45]} size={2.5} speed={0.55} color={spec.accent} />
          )}

          {/* Crisp Non-Clipping Manga Door Heading Plate */}
          <group ref={signRef} position={[0, h / 2 + 0.32, 0.14]}>
            <mesh>
              <boxGeometry args={[1.56, 0.44, 0.05]} />
              <meshBasicMaterial color={isActive ? "#0D0E12" : "#FFFFFF"} />
              <Edges color={isActive ? spec.accent : "#0D0E12"} lineWidth={2.2} />
            </mesh>
            <Text position={[0, 0.06, 0.035]} font={ANTON_FONT} fontSize={0.19} color={isActive ? "#FFFFFF" : "#0D0E12"} anchorX="center" anchorY="middle">
              {`${spec.num} · ${spec.label}`}
            </Text>
            <Text position={[0, -0.12, 0.035]} font={ZEN_FONT} fontSize={0.075} letterSpacing={0.12} color={isActive ? spec.accent : "#52525B"} anchorX="center" anchorY="middle">
              {isActive ? "CLICK OR ENTER TO OPEN" : spec.sub.toUpperCase()}
            </Text>
          </group>
        </group>
      </group>
    </group>
  );
}

function CorridorSegment({
  segmentIndex,
  centeredDoor,
  triggerDoorTransition,
}: {
  segmentIndex: number;
  centeredDoor: RoomId | null;
  triggerDoorTransition: (room: RoomId) => void;
}) {
  const zStart = CORRIDOR_MAX_Z - segmentIndex * SEGMENT_LENGTH;
  return (
    <group>
      <SkybridgeArchitecture zStart={zStart} wallX={WALL_X_OUTER} corridorH={CORRIDOR_H} centeredDoor={centeredDoor} segmentIndex={segmentIndex} />
      <CorridorGuardians3D zStart={zStart} wallX={WALL_X_OUTER} />
      <SplittingWelcomeAndAvatar zStart={zStart} segmentIndex={segmentIndex} />
      {HALL_DOOR_META.map((door) => (
        <SawtoothDoor
          key={`${segmentIndex}-${door.id}`}
          spec={door}
          worldZ={zStart + door.relZ}
          triggerDoorTransition={triggerDoorTransition}
        />
      ))}
    </group>
  );
}

/**
 * Exact ITOM Infinite Recycling Corridor:
 * - Renders Segment 0 behind Entrance glass even before entry so corridor depth shines through
 * - smoothing = 0.035 (`useInfiniteCamera.js`) for long silk inertia + gentle door glance
 * - 30-frame smooth rotation blend-in after exiting rooms or closing an inspected wall painting
 */
export default function InfiniteAnimeCorridor() {
  const { camera, size } = useThree();
  const {
    hasEntered,
    currentRoom,
    corridorZ,
    triggerDoorTransition,
    doorTransition,
    scrollRequest,
    clearScrollRequest,
    centeredDoor,
    setCenteredDoor,
    inspectedArtwork,
  } = useItomScene();

  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const perfDegraded = useStoryStore((s) => s.perfDegraded);
  const particleCount = size.width < 768 || perfDegraded ? 60 : 160;
  const particles = useHallwayEmbersResources(particleCount);

  const [currentSegment, setCurrentSegment] = useState(0);
  const currentSegmentRef = useRef(0);

  const targetZRef = useRef(corridorZ);
  const currentZRef = useRef(corridorZ);
  const prevRoomRef = useRef<RoomId | null>(currentRoom);
  const prevInspectRef = useRef(inspectedArtwork);
  const swipeGlanceRef = useRef(0);
  const targetSwipeGlanceRef = useRef(0);
  const blendFramesRef = useRef(0);
  const savedRotRef = useRef({ x: 0, y: 0, z: 0 });
  const centeredRef = useRef<RoomId | null>(centeredDoor);

  useEffect(() => {
    centeredRef.current = centeredDoor;
  }, [centeredDoor]);

  // Handle clicking the final empty barrier door -> rush through & reset cleanly to Door 01 / WELCOME start
  useEffect(() => {
    const onRestart = () => {
      const perspCam = camera as THREE.PerspectiveCamera;
      gsap.killTweensOf(targetZRef);
      gsap.killTweensOf(perspCam);
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.killTweensOf(targetZRef);
          targetZRef.current = CORRIDOR_MAX_Z;
          currentZRef.current = CORRIDOR_MAX_Z;
          currentSegmentRef.current = 0;
          setCurrentSegment(0);
          camera.position.set(0, 0.16, CORRIDOR_MAX_Z);
          camera.rotation.set(0, 0, 0);
          sceneRuntime.setCorridor(CORRIDOR_MAX_Z, 0);
          gsap.to(perspCam, {
            fov: 56,
            duration: 0.48,
            ease: "power3.out",
            onUpdate: () => perspCam.updateProjectionMatrix(),
          });
        },
      });
      tl.to(
        targetZRef,
        {
          current: CORRIDOR_MAX_Z - SEGMENT_LENGTH - 1.5,
          duration: 0.34,
          ease: "power2.in",
        },
        0
      ).to(
        perspCam,
        {
          fov: 72,
          duration: 0.34,
          ease: "power2.in",
          onUpdate: () => perspCam.updateProjectionMatrix(),
        },
        0
      );
    };
    window.addEventListener("dv:restart-corridor", onRestart);
    return () => window.removeEventListener("dv:restart-corridor", onRestart);
  }, [camera]);

  useEffect(() => {
    if (scrollRequest) {
      if (scrollRequest.z >= CORRIDOR_MAX_Z) {
        targetZRef.current = CORRIDOR_MAX_Z;
      } else {
        const segOffset = currentSegmentRef.current * SEGMENT_LENGTH;
        const offsetInSeg = CORRIDOR_MAX_Z - (scrollRequest.z + 4.4);
        targetZRef.current = Math.min(CORRIDOR_MAX_Z, CORRIDOR_MAX_Z - segOffset - offsetInSeg);
      }
      clearScrollRequest();
    }
  }, [scrollRequest, clearScrollRequest]);

  // Smooth 30-frame rotation blend-in when exiting a room or dismissing an inspected wall painting
  useEffect(() => {
    const wasInRoom = prevRoomRef.current !== null;
    prevRoomRef.current = currentRoom;
    if (wasInRoom && currentRoom === null && !doorTransition) {
      const perspCam = camera as THREE.PerspectiveCamera;
      perspCam.fov = 56;
      perspCam.updateProjectionMatrix();
      targetZRef.current = corridorZ;
      currentZRef.current = corridorZ;
      camera.position.set(0, 0.16, corridorZ);
      savedRotRef.current = { x: camera.rotation.x, y: camera.rotation.y, z: camera.rotation.z };
      blendFramesRef.current = 30;
      sceneRuntime.setCorridor(corridorZ, zToScrollProgress(corridorZ));
    }
  }, [camera, corridorZ, currentRoom, doorTransition]);

  useEffect(() => {
    const wasInspecting = prevInspectRef.current !== null;
    prevInspectRef.current = inspectedArtwork;
    if (wasInspecting && inspectedArtwork === null) {
      savedRotRef.current = { x: camera.rotation.x, y: camera.rotation.y, z: camera.rotation.z };
      blendFramesRef.current = 30;
    }
  }, [camera, inspectedArtwork]);

  useEffect(() => {
    if (hasEntered && currentRoom === null) {
      targetZRef.current = corridorZ;
      currentZRef.current = corridorZ;
      camera.position.set(0, 0.16, corridorZ);
      camera.rotation.set(0, 0, 0);
      sceneRuntime.setCorridor(corridorZ, zToScrollProgress(corridorZ));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasEntered]);

  // Exact ITOM gsap/Observer Wheel + Touch + Keyboard Controls (paused when inspecting a painting)
  useEffect(() => {
    if (!hasEntered || currentRoom !== null || doorTransition !== null || inspectedArtwork !== null) return;

    const SCROLL_SPEED = 0.022;
    const CORRIDOR_END_STOP_Z = CORRIDOR_MAX_Z - SEGMENT_LENGTH + 4.4;
    let touchY = 0;
    let touchX = 0;

    const obs = Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      onWheel: (self) => {
        const ev = self.event as WheelEvent;
        ev.preventDefault();
        const raw = ev.deltaMode === 1 ? ev.deltaY * 32 : ev.deltaMode === 2 ? ev.deltaY * 400 : ev.deltaY;
        targetZRef.current = THREE.MathUtils.clamp(targetZRef.current - raw * SCROLL_SPEED, CORRIDOR_END_STOP_Z, CORRIDOR_MAX_Z);
        if (Math.abs(raw) > 25 && useStoryStore.getState().soundEnabled) {
          import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playStep());
        }
      },
      onPress: (self) => {
        const te = self.event as TouchEvent;
        if (te.touches && te.touches.length > 0) {
          touchY = te.touches[0].clientY;
          touchX = te.touches[0].clientX;
        }
      },
      onDrag: (self) => {
        const te = self.event as TouchEvent;
        if (te.touches && te.touches.length > 0) {
          const dy = touchY - te.touches[0].clientY;
          const dx = touchX - te.touches[0].clientX;
          touchY = te.touches[0].clientY;
          touchX = te.touches[0].clientX;
          targetZRef.current = THREE.MathUtils.clamp(targetZRef.current - dy * SCROLL_SPEED * 1.6, CORRIDOR_END_STOP_Z, CORRIDOR_MAX_Z);
          targetSwipeGlanceRef.current = THREE.MathUtils.clamp(targetSwipeGlanceRef.current + dx * 0.003, -0.24, 0.24);
        }
      },
      onRelease: () => {
        targetSwipeGlanceRef.current = 0;
      },
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        const mult = e.key === "PageDown" ? 400 : e.key === " " ? 220 : 120;
        targetZRef.current = THREE.MathUtils.clamp(targetZRef.current - mult * SCROLL_SPEED, CORRIDOR_END_STOP_Z, CORRIDOR_MAX_Z);
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        const mult = e.key === "PageUp" ? 400 : 120;
        targetZRef.current = THREE.MathUtils.clamp(targetZRef.current + mult * SCROLL_SPEED, CORRIDOR_END_STOP_Z, CORRIDOR_MAX_Z);
      } else if (e.key === "Enter" && centeredRef.current) {
        e.preventDefault();
        triggerDoorTransition(centeredRef.current);
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        const door = HALL_DOOR_META[Number(e.key) - 1];
        if (door) {
          targetZRef.current = CORRIDOR_MAX_Z - currentSegmentRef.current * SEGMENT_LENGTH + door.relZ + 4.4;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      obs.kill();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [hasEntered, currentRoom, doorTransition, inspectedArtwork, triggerDoorTransition]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    particles.material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    particles.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

    if (!hasEntered || currentRoom !== null || doorTransition !== null || inspectedArtwork !== null) return;

    // Exact ITOM inertia (smoothing = 0.035 @ 60fps for silk deceleration)
    const zAlpha = 1 - Math.pow(1 - 0.035, dt * 60);
    currentZRef.current = THREE.MathUtils.lerp(currentZRef.current, targetZRef.current, zAlpha);
    camera.position.z = currentZRef.current;

    const seg = getSegmentFromZ(currentZRef.current);
    if (seg !== currentSegmentRef.current) {
      currentSegmentRef.current = seg;
      setCurrentSegment(seg);
    }

    const pct = zToScrollProgress(currentZRef.current);
    sceneRuntime.setCorridor(currentZRef.current, pct);

    const segStartZ = CORRIDOR_MAX_Z - seg * SEGMENT_LENGTH;
    const matchedDoor =
      HALL_DOOR_META.find((d) => {
        const dist = currentZRef.current - (segStartZ + d.relZ);
        return dist >= 0.4 && dist <= 7.8;
      }) ?? null;
    const nextCentered = matchedDoor ? matchedDoor.id : null;
    if (nextCentered !== centeredRef.current) {
      centeredRef.current = nextCentered;
      setCenteredDoor(nextCentered);
    }

    let targetGlance = 0;
    for (const d of HALL_DOOR_META) {
      const dist = currentZRef.current - (segStartZ + d.relZ);
      if (dist > -2 && dist < 14) {
        const s = dist > 7 ? (14 - dist) / 7 : (dist + 2) / 9;
        targetGlance = easeOutQuad(s) * 0.15 * (d.side === "left" ? 1 : -1);
        break;
      }
    }

    swipeGlanceRef.current = THREE.MathUtils.damp(swipeGlanceRef.current, targetSwipeGlanceRef.current, 6, dt);

    if (!reducedMotion) {
      const breatheY = Math.sin(state.clock.elapsedTime * 1.1) * 0.012;
      const px = THREE.MathUtils.clamp(state.pointer.x * 0.3, -0.34, 0.34);
      const py = THREE.MathUtils.clamp(state.pointer.y * 0.13, -0.14, 0.14);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, px, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.16 + breatheY + py, 4.5, dt);

      const desiredRotY = targetGlance - state.pointer.x * 0.05 + swipeGlanceRef.current;
      const desiredRotX = state.pointer.y * 0.02;

      if (blendFramesRef.current > 0) {
        const progress = 1 - blendFramesRef.current / 30;
        camera.rotation.y = THREE.MathUtils.lerp(savedRotRef.current.y, desiredRotY, progress);
        camera.rotation.x = THREE.MathUtils.lerp(savedRotRef.current.x, desiredRotX, progress);
        blendFramesRef.current -= 1;
      } else {
        camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, desiredRotY, 4.5, dt);
        camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, desiredRotX, 5, dt);
      }
      camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, 0, 5, dt);
    }
  });

  const activeSegments = useMemo(() => {
    const list = [currentSegment, currentSegment + 1];
    if (currentSegment > 0) list.unshift(currentSegment - 1);
    return list;
  }, [currentSegment]);

  return (
    <group visible={currentRoom === null}>
      {activeSegments.map((segIdx) => (
        <CorridorSegment
          key={`seg-${segIdx}`}
          segmentIndex={segIdx}
          centeredDoor={centeredDoor}
          triggerDoorTransition={triggerDoorTransition}
        />
      ))}
      <points geometry={particles.geometry} material={particles.material} />
    </group>
  );
}

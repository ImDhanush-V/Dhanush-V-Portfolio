"use client";

import { Edges, Sparkles, Text, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useStoryStore } from "@/src/animation/storyStore";
import { type InspectedArtworkSpec, useItomScene } from "@/src/context/ItomSceneContext";
import { createMangaRevealMaterial } from "./MangaInkShader";

const ANTON_FONT = "./fonts/Anton-Regular.ttf";

const tempPos = new THREE.Vector3();
const tempRot = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const tempCamDir = new THREE.Vector3();
const tempCamRight = new THREE.Vector3();
const tempEuler = new THREE.Euler();
const tempQuat = new THREE.Quaternion();

interface GalleryArtworkSpec extends InspectedArtworkSpec {
  relZ: number;
  side: "left" | "right";
  src: string;
  variant: "wide" | "scroll";
}

const GALLERY_WORKS: GalleryArtworkSpec[] = [
  {
    id: "quote-future-horizon",
    relZ: -16.8,
    side: "right",
    src: "./images/quotes/quote-future-horizon.jpg",
    variant: "wide",
    rank: "QUOTE 01 · ONE PIECE",
    title: "\"IF YOU DON'T TAKE RISKS, YOU CAN'T CREATE A FUTURE.\"",
    subtitle: "MONKEY D. LUFFY · ONE PIECE // BUILDER PHILOSOPHY",
    detail:
      "Every meaningful engineering leap — launching GenMCQ AI for clinicians or shipping full-stack ChefNet AI — started by stepping onto unfamiliar terrain before feeling ready.",
    accent: "#E63946",
    targetRoom: "about",
    metrics: [
      { label: "Ownership & Bias to Ship", value: "S-RANK", pct: 95 },
      { label: "Applied AI Exploration", value: "100% COMMIT", pct: 96 },
      { label: "Production Follow-Through", value: "END-TO-END", pct: 93 },
    ],
    tags: ["One Piece", "First Principles", "Courage to Build"],
  },
  {
    id: "quote-self-belief",
    relZ: -34.8,
    side: "left",
    src: "./images/quotes/quote-self-belief.jpg",
    variant: "wide",
    rank: "QUOTE 02 · NARUTO",
    title: "\"HARD WORK IS WORTHLESS FOR THOSE WHO DON'T BELIEVE IN THEMSELVES.\"",
    subtitle: "NARUTO UZUMAKI · NARUTO // RELENTLESS CONSISTENCY",
    detail:
      "Daily iteration across Python automation scripts, SQL pipeline tuning, and MSc Data Analytics projects compounds quietly until hard problems look effortless.",
    accent: "#FF6A2B",
    targetRoom: "about",
    metrics: [
      { label: "Daily Iteration Rhythm", value: "CONTINUOUS", pct: 94 },
      { label: "Debug Persistence", value: "UNBROKEN", pct: 97 },
      { label: "Self-Reliant Execution", value: "VERIFIED", pct: 92 },
    ],
    tags: ["Naruto", "Discipline", "Compounding Effort"],
  },
  {
    id: "quote-fight-resolve",
    relZ: -49.2,
    side: "right",
    src: "./images/quotes/quote-fight-resolve.jpg",
    variant: "scroll",
    rank: "QUOTE 03 · ATTACK ON TITAN",
    title: "\"IF YOU WIN, YOU LIVE. IF YOU LOSE, YOU DIE. IF YOU DON'T FIGHT, YOU CAN'T WIN!\"",
    subtitle: "EREN YEAGER · ATTACK ON TITAN // CLINICAL FOCUS",
    detail:
      "High-pressure engineering demands sharp clarity: chasing down race conditions, running 150-user K6 load tests before release, and never shipping guesswork.",
    accent: "#2D9C6F",
    targetRoom: "gallery",
    metrics: [
      { label: "Composure Under Load", value: "150+ USERS", pct: 92 },
      { label: "Tactical Execution", value: "PRECISION", pct: 90 },
      { label: "Team Responsibility", value: "100%", pct: 95 },
    ],
    tags: ["Attack on Titan", "Resilience", "Precision"],
  },
  {
    id: "quote-surpass-limits",
    relZ: -63.8,
    side: "left",
    src: "./images/quotes/quote-surpass-limits.jpg",
    variant: "wide",
    rank: "QUOTE 04 · BLACK CLOVER",
    title: "\"SURPASS YOUR LIMITS. RIGHT HERE. RIGHT NOW.\"",
    subtitle: "YAMI SUKEHIRO · BLACK CLOVER // CLICK FOR CONTACT",
    detail:
      "Transitioning from undergraduate Computer Science & Electronics into MSc Data Analytics, clinical research cohorts, and multi-agent AI engineering means raising the bar every sprint — ready to build together?",
    accent: "#3A86FF",
    targetRoom: "contact",
    metrics: [
      { label: "Learning Velocity", value: "EXPONENTIAL", pct: 96 },
      { label: "Multicentre Leadership", value: "12+ COLLEGES", pct: 91 },
      { label: "Role Readiness", value: "HIRE READY", pct: 98 },
    ],
    tags: ["Black Clover", "Limit Breaker", "Contact & Roles"],
  },
];

/**
 * Clickable & Hover-Levitating Manga Wallpaper Frame:
 * - At rest: B&W sumi ink + crisp museum frame / Kakejiku scroll on wall
 * - On Hover: detaches forward (+0.38m), LEVITATES upward (+0.22m) with smooth zero-gravity bobbing,
 *   tilts toward camera, glows a floating drop shadow on the wall, and washes into full anime wallpaper color!
 * - On Click: flies cleanly to center-screen with 3D pointer tilt & Animated Telemetry HUD.
 */
function InspectableGalleryWork({
  spec,
  zStart,
  wallX,
  instanceKey,
}: {
  spec: GalleryArtworkSpec;
  zStart: number;
  wallX: number;
  instanceKey: string;
}) {
  const { camera, viewport } = useThree();
  const { inspectedArtwork, setInspectedArtwork, currentRoom, doorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const tex = useTexture(spec.src);
  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);

  const mat = useMemo(
    () => createMangaRevealMaterial({ map: tex, accent: spec.accent }),
    [tex, spec.accent]
  );
  useEffect(() => () => mat.dispose(), [mat]);

  const [hovered, setHovered] = useState(false);
  const [hasBeenClicked, setHasBeenClicked] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const isInspected = inspectedArtwork?.id === instanceKey;
  // Color ALWAYS blooms on hover or inspect; sparkles/glow stay off after first click
  const active = hovered || isInspected;
  const showGlow = hovered && !isInspected && !hasBeenClicked;
  const isLeft = spec.side === "left";

  const origX = isLeft ? -wallX + 0.08 : wallX - 0.08;
  const origZ = zStart + spec.relZ;
  const origRotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

  const originalPos = useMemo(() => new THREE.Vector3(origX, 0.04, origZ), [origX, origZ]);
  const originalRot = useMemo(() => new THREE.Euler(0, origRotY, 0), [origRotY]);

  useEffect(() => {
    gsap.to(mat.uniforms.uProgress, {
      value: active ? 1.0 : 0.0,
      duration: active ? 0.65 : 0.45,
      ease: "power2.out",
      overwrite: true,
    });
  }, [active, mat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    mat.uniforms.uTime.value = t;

    if (isInspected) {
      camera.getWorldDirection(tempCamDir);
      tempCamRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      const isDesktop = viewport.width >= 6.5;
      const baseDist = spec.variant === "wide" ? 2.65 : 2.38;
      const dist = THREE.MathUtils.clamp(baseDist + Math.max(0, 1.75 - viewport.aspect) * 1.1, baseDist, 3.35);

      tempPos.copy(camera.position).add(tempCamDir.multiplyScalar(dist));
      if (isDesktop) {
        tempPos.add(tempCamRight.multiplyScalar(-0.56));
      } else {
        tempPos.y += 0.22;
      }

      tempRot.copy(camera.quaternion);
      if (!reducedMotion) {
        tempEuler.set(-state.pointer.y * 0.2, state.pointer.x * 0.22, 0);
        tempQuat.setFromEuler(tempEuler);
        tempRot.multiply(tempQuat);
      }
      tempScale.setScalar(1.0);
    } else if (hovered) {
      // Hover Levitation: floats forward from wall, rises & bobs smoothly in mid-air
      tempPos.copy(originalPos);
      tempPos.x += isLeft ? 0.38 : -0.38;
      tempPos.y = reducedMotion ? 0.24 : 0.24 + Math.sin(t * 2.8) * 0.065;

      const hoverBankY = origRotY + (isLeft ? -0.14 : 0.14);
      const hoverRollZ = reducedMotion ? 0 : Math.cos(t * 2.2) * 0.028;
      tempEuler.set(0, hoverBankY, hoverRollZ);
      tempRot.setFromEuler(tempEuler);
      const pulseScale = reducedMotion ? 1.07 : 1.07 + Math.sin(t * 2.8) * 0.015;
      tempScale.setScalar(pulseScale);
    } else {
      tempPos.copy(originalPos);
      tempRot.setFromEuler(originalRot);
      tempScale.setScalar(1.0);
    }

    const factor = Math.min(1, dt * 6.5);
    groupRef.current.position.lerp(tempPos, factor);
    groupRef.current.quaternion.slerp(tempRot, factor);
    groupRef.current.scale.lerp(tempScale, factor);
  });

  const isWide = spec.variant === "wide";
  const pw = isWide ? 2.42 : 1.18;
  const ph = isWide ? 1.38 : 1.76;

  return (
    <group>
      {/* Projected Floor Shadow Ring only when unclicked artwork levitates on hover */}
      {showGlow && (
        <mesh
          position={[isLeft ? -wallX + 0.46 : wallX - 0.46, -1.91, origZ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1.4, pw * 0.88]} />
          <meshBasicMaterial color={spec.accent} transparent opacity={0.28} />
        </mesh>
      )}

      <group
        ref={groupRef}
        position={[origX, 0.04, origZ]}
        rotation={[0, origRotY, 0]}
        onClick={(e) => {
          if (currentRoom !== null || doorTransition !== null) return;
          e.stopPropagation();
          setHasBeenClicked(true);
          import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
          if (isInspected) {
            setInspectedArtwork(null);
          } else {
            setInspectedArtwork({
              id: instanceKey,
              rank: spec.rank,
              title: spec.title,
              subtitle: spec.subtitle,
              detail: spec.detail,
              accent: spec.accent,
              metrics: spec.metrics,
              tags: spec.tags,
              targetRoom: spec.targetRoom,
            });
          }
        }}
        onPointerOver={(e) => {
          if (currentRoom !== null || doorTransition !== null) return;
          e.stopPropagation();
          setHovered(true);
          import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playHover());
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {isWide ? (
          <>
            <mesh position={[0, 0, -0.03]}>
              <boxGeometry args={[pw + 0.18, ph + 0.18, 0.04]} />
              <meshBasicMaterial color={showGlow ? spec.accent : "#0D0E12"} />
              <Edges color={showGlow ? "#FFFFFF" : "#0D0E12"} lineWidth={1.6} />
            </mesh>
            <mesh position={[0, 0, -0.008]}>
              <planeGeometry args={[pw + 0.09, ph + 0.09]} />
              <meshBasicMaterial color="#FAF9F5" />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, ph / 2 + 0.08, -0.01]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, pw + 0.14, 12]} />
              <meshBasicMaterial color={showGlow ? spec.accent : "#0D0E12"} />
            </mesh>
            <mesh position={[0, -ph / 2 - 0.04, 0.01]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.024, 0.024, pw + 0.18, 12]} />
              <meshBasicMaterial color={showGlow ? spec.accent : "#0D0E12"} />
            </mesh>
          </>
        )}

        <mesh position={[0, 0, 0.008]} material={mat}>
          <planeGeometry args={[pw, ph]} />
        </mesh>

        {/* Rising Levitation Sparkles only before painting is clicked */}
        {showGlow && !reducedMotion && (
          <Sparkles count={18} scale={[pw + 0.4, ph + 0.6, 0.4]} position={[0, 0.1, 0.18]} size={2.1} speed={0.85} color={spec.accent} />
        )}

        <group position={[0, -ph / 2 - 0.18, 0.02]}>
          <mesh>
            <boxGeometry args={[1.38, 0.21, 0.02]} />
            <meshBasicMaterial color={showGlow ? "#0D0E12" : "#FFFFFF"} />
            <Edges color={showGlow ? spec.accent : "#0D0E12"} lineWidth={1.4} />
          </mesh>
          <Text position={[0, 0, 0.015]} font={ANTON_FONT} fontSize={0.072} color={showGlow ? spec.accent : "#0D0E12"} anchorX="center" anchorY="middle">
            {isInspected
              ? "INSPECTING · ESC TO CLOSE"
              : showGlow
                ? spec.id === "quote-surpass-limits"
                  ? "SURPASS LIMITS · CLICK FOR CONTACT →"
                  : "ANIME QUOTE · CLICK TO INSPECT"
                : spec.rank}
          </Text>
        </group>
      </group>
    </group>
  );
}

export default function CorridorGuardians3D({
  zStart,
  wallX,
}: {
  zStart: number;
  wallX: number;
}) {
  const standTex = useTexture("./images/gallery/torii-dawn.jpg");
  useEffect(() => {
    standTex.colorSpace = THREE.SRGBColorSpace;
  }, [standTex]);
  const standMat = useMemo(() => createMangaRevealMaterial({ map: standTex, accent: "#FFB703" }), [standTex]);
  useEffect(() => () => standMat.dispose(), [standMat]);

  const floorY = -1.925;

  return (
    <group>
      {GALLERY_WORKS.map((spec) => {
        const instanceKey = `${zStart}-${spec.id}`;
        return (
          <InspectableGalleryWork
            key={instanceKey}
            spec={spec}
            zStart={zStart}
            wallX={wallX}
            instanceKey={instanceKey}
          />
        );
      })}

      {/* Minimalist Gallery Credenza Cabinet + Standing Miniature Artwork (Right Wall zStart - 56.5, opposite Door 03) */}
      <group position={[wallX - 0.32, floorY, zStart - 56.5]}>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.52, 0.88, 1.05]} />
          <meshBasicMaterial color="#EAE7DF" />
          <Edges color="#0D0E12" lineWidth={1.6} />
        </mesh>
        <mesh position={[-0.265, 0.56, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.92, 0.02]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        <group position={[0.02, 1.1, 0]} rotation={[0, -Math.PI / 2 + 0.24, 0]}>
          <mesh position={[0, 0, -0.015]}>
            <boxGeometry args={[0.42, 0.34, 0.025]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, 0, 0.005]} material={standMat}>
            <planeGeometry args={[0.36, 0.28]} />
          </mesh>
        </group>
      </group>

      {/* Architectural Monochrome Sculpted Bonsai (Left Wall at zStart - 64.5) */}
      <group position={[-wallX + 0.52, floorY, zStart - 64.5]}>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.26, 0.2, 0.52, 8]} />
          <meshBasicMaterial color="#EAE7DF" />
          <Edges color="#0D0E12" lineWidth={1.5} />
        </mesh>
        <mesh position={[0, 0.84, 0]} rotation={[0, 0.2, 0.14]}>
          <cylinderGeometry args={[0.032, 0.055, 0.72, 6]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        <mesh position={[0.08, 1.24, 0.04]}>
          <dodecahedronGeometry args={[0.32, 0]} />
          <meshBasicMaterial color="#FAF9F5" />
          <Edges color="#0D0E12" lineWidth={1.4} />
        </mesh>
        <mesh position={[-0.12, 1.05, -0.05]}>
          <dodecahedronGeometry args={[0.22, 0]} />
          <meshBasicMaterial color="#E6E3DC" />
          <Edges color="#0D0E12" lineWidth={1.3} />
        </mesh>
      </group>

      {/* High Architectural Wall Ventilation Grates */}
      {GALLERY_WORKS.map((w) => {
        const oppSide = w.side === "left" ? "right" : "left";
        return (
          <group
            key={`vent-${zStart}-${w.id}`}
            position={[oppSide === "left" ? -wallX + 0.02 : wallX - 0.02, 1.38, zStart + w.relZ]}
            rotation={[0, oppSide === "left" ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <mesh>
              <planeGeometry args={[0.72, 0.34]} />
              <meshBasicMaterial color="#FAF9F5" />
              <Edges color="#0D0E12" lineWidth={1.2} />
            </mesh>
            {[-0.08, 0, 0.08].map((vy) => (
              <mesh key={vy} position={[0, vy, 0.005]}>
                <planeGeometry args={[0.58, 0.02]} />
                <meshBasicMaterial color="#0D0E12" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

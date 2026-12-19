"use client";

import { Edges, Sparkles, Text, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { createMangaRevealMaterial, createMonoArchMaterial } from "./corridor/MangaInkShader";

const ENTRANCE_Z = 18.5;
const ANTON_FONT = "./fonts/Anton-Regular.ttf";
const ZEN_FONT = "./fonts/ZenKakuGothicNew-Bold.ttf";

const SPEED_RAY_ANGLES = [
  -2.62, -2.36, -2.08, -1.04, -0.78, -0.52,
  0.34, 0.56, 0.84, 1.12, 2.02, 2.3, 2.58, 2.82,
];

/**
 * Iconic Manga-Torii Anime Gallery Entrance (`Z = 18.5`):
 * - Modern Japanese Torii gateway in heavy ink black (#0D0E12) with crisp crimson (#D92D43) kasagi cap
 * - Subtle radial manga speed-lines radiating behind the gate on clean paper (#FAF8F4) walls
 * - Crystal-clear double glass doors with delicate outer kumiko side slats (zero floating clutter)
 *   revealing the bright WELCOME corridor straight down the center from frame 1
 * - Twin swaying paper lanterns (chochin) + two full-bleed anime quote/scene murals wiping
 *   from pure B&W manga ink into vibrant full color on hover
 */
export default function EntranceSanctuary() {
  const { camera } = useThree();
  const { hasEntered, markEntered } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const floorTex = useTexture("./textures/hallway/floor-wood-painted.webp");
  const wallTex = useTexture("./textures/hallway/school-wall-painted.webp");
  const leftMuralTex = useTexture("./images/wallpapers/wp-lightning-ronin.jpg");
  const rightMuralTex = useTexture("./images/wallpapers/wp-sakura-bridge.jpg");

  useEffect(() => {
    [floorTex, wallTex].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 3);
    });
    [leftMuralTex, rightMuralTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [floorTex, wallTex, leftMuralTex, rightMuralTex]);

  const leftMuralMat = useMemo(
    () => createMangaRevealMaterial({ map: leftMuralTex, accent: "#D92D43" }),
    [leftMuralTex]
  );
  const rightMuralMat = useMemo(
    () => createMangaRevealMaterial({ map: rightMuralTex, accent: "#D92D43" }),
    [rightMuralTex]
  );
  const entranceFloorMat = useMemo(
    () =>
      createMonoArchMaterial({
        map: floorTex,
        darkHex: "#CFCBC2",
        lightHex: "#F5F3EE",
        repeatX: 2.5,
        repeatY: 3.5,
      }),
    [floorTex]
  );
  const entranceWallMat = useMemo(
    () =>
      createMonoArchMaterial({
        map: wallTex,
        darkHex: "#EBE8E0",
        lightHex: "#FAF8F4",
        repeatX: 3,
        repeatY: 1,
      }),
    [wallTex]
  );

  useEffect(() => {
    return () => {
      leftMuralMat.dispose();
      rightMuralMat.dispose();
      entranceFloorMat.dispose();
      entranceWallMat.dispose();
    };
  }, [leftMuralMat, rightMuralMat, entranceFloorMat, entranceWallMat]);

  const [hovered, setHovered] = useState(false);
  const [leftArtHovered, setLeftArtHovered] = useState(false);
  const [rightArtHovered, setRightArtHovered] = useState(false);
  const [animating, setAnimating] = useState(false);

  const leftDoorPivot = useRef<THREE.Group>(null);
  const rightDoorPivot = useRef<THREE.Group>(null);
  const leftHandleRef = useRef<THREE.Group>(null);
  const rightHandleRef = useRef<THREE.Group>(null);
  const leftLanternRef = useRef<THREE.Group>(null);
  const rightLanternRef = useRef<THREE.Group>(null);
  const animatingRef = useRef(false);

  useEffect(() => {
    if (hasEntered) {
      animatingRef.current = false;
      return;
    }
    animatingRef.current = false;
    camera.position.set(0, 0.2, 24.5);
    camera.rotation.set(0, 0, 0);
    if (leftDoorPivot.current) leftDoorPivot.current.rotation.y = 0;
    if (rightDoorPivot.current) rightDoorPivot.current.rotation.y = 0;
    if (leftHandleRef.current) leftHandleRef.current.rotation.z = 0;
    if (rightHandleRef.current) rightHandleRef.current.rotation.z = 0;
  }, [camera, hasEntered]);

  useEffect(() => {
    gsap.to(leftMuralMat.uniforms.uProgress, {
      value: leftArtHovered || hovered || animating ? 1.0 : 0.0,
      duration: 0.65,
      ease: "power2.out",
      overwrite: true,
    });
  }, [leftArtHovered, hovered, animating, leftMuralMat]);

  useEffect(() => {
    gsap.to(rightMuralMat.uniforms.uProgress, {
      value: rightArtHovered || hovered || animating ? 1.0 : 0.0,
      duration: 0.65,
      ease: "power2.out",
      overwrite: true,
    });
  }, [rightArtHovered, hovered, animating, rightMuralMat]);

  const handleEnter = useCallback(() => {
    if (animatingRef.current || hasEntered) return;
    animatingRef.current = true;
    setAnimating(true);
    document.body.style.cursor = "auto";

    if (reducedMotion) {
      camera.position.set(0, 0.2, 10.0);
      camera.rotation.set(0, 0, 0);
      setAnimating(false);
      markEntered();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setAnimating(false);
        markEntered();
      },
    });

    if (leftHandleRef.current) {
      tl.to(leftHandleRef.current.rotation, { z: 0.36, duration: 0.16, ease: "power2.out" }, 0);
    }
    if (rightHandleRef.current) {
      tl.to(rightHandleRef.current.rotation, { z: -0.36, duration: 0.16, ease: "power2.out" }, 0);
    }
    if (leftDoorPivot.current) {
      tl.to(leftDoorPivot.current.rotation, { y: -Math.PI * 0.56, duration: 0.88, ease: "power2.out" }, 0.12);
    }
    if (rightDoorPivot.current) {
      tl.to(rightDoorPivot.current.rotation, { y: Math.PI * 0.56, duration: 0.88, ease: "power2.out" }, 0.12);
    }

    tl.to(camera.position, { x: 0, y: 0.18, z: 10.0, duration: 1.5, ease: "power2.inOut" }, 0.22);
    tl.to(camera.rotation, { x: 0, y: 0, z: 0, duration: 1.0, ease: "power2.out" }, 0.22);
  }, [camera, hasEntered, markEntered, reducedMotion]);

  useEffect(() => {
    if (hasEntered) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) {
        e.preventDefault();
        handleEnter();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        handleEnter();
      }
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && touchY - e.touches[0].clientY > 18) handleEnter();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [hasEntered, handleEnter]);

  useEffect(() => {
    if (animating || hasEntered) return;
    if (leftDoorPivot.current) {
      gsap.to(leftDoorPivot.current.rotation, { y: hovered ? -0.14 : 0, duration: 0.32, ease: "power2.out" });
    }
    if (rightDoorPivot.current) {
      gsap.to(rightDoorPivot.current.rotation, { y: hovered ? 0.14 : 0, duration: 0.32, ease: "power2.out" });
    }
    if (leftHandleRef.current) {
      gsap.to(leftHandleRef.current.rotation, { z: hovered ? 0.12 : 0, duration: 0.22, ease: "power2.out" });
    }
    if (rightHandleRef.current) {
      gsap.to(rightHandleRef.current.rotation, { z: hovered ? -0.12 : 0, duration: 0.22, ease: "power2.out" });
    }
  }, [hovered, animating, hasEntered]);

  useFrame((state, delta) => {
    if (hasEntered || animating) return;
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      const dt = Math.min(delta, 0.05);
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -(state.pointer.x * Math.PI) / 58, 4.2, dt);
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, (state.pointer.y * Math.PI) / 76, 4.2, dt);
      if (leftLanternRef.current) {
        leftLanternRef.current.rotation.z = Math.sin(t * 1.4) * 0.045;
      }
      if (rightLanternRef.current) {
        rightLanternRef.current.rotation.z = Math.cos(t * 1.25) * 0.045;
      }
    }
  });

  if (hasEntered) return null;

  const floorY = -1.78;
  const doorW = 1.32;
  const doorH = 2.86;
  const doorY = floorY + doorH / 2 + 0.04;

  const bindDoorHover = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      handleEnter();
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(true);
      if (!animating) document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "auto";
    },
  };

  return (
    <group>
      {/* Crisp B&W Manga Atrium Floor */}
      <mesh position={[0, floorY, 19.0]} rotation={[-Math.PI / 2, 0, 0]} material={entranceFloorMat}>
        <planeGeometry args={[15, 18]} />
      </mesh>

      {/* Stepped Shrine Stone Approach Walkway leading straight into the Torii */}
      {[0, 1, 2, 3, 4].map((step) => (
        <mesh
          key={`stone-${step}`}
          position={[0, floorY + 0.012, 23.0 - step * 1.1]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[2.35, 0.86]} />
          <meshBasicMaterial color={hovered ? "#FFF7F7" : "#FAF8F4"} />
          <Edges color={hovered && step >= 3 ? "#D92D43" : "#0D0E12"} lineWidth={1.8} />
        </mesh>
      ))}
      {/* Thin Crimson Center Guide Lines along Threshold */}
      {[-1.34, 1.34].map((lx) => (
        <mesh key={`line-${lx}`} position={[lx, floorY + 0.01, 20.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.045, 5.2]} />
          <meshBasicMaterial color="#D92D43" />
        </mesh>
      ))}

      <group position={[0, 0, ENTRANCE_Z]}>
        {/* Clean Off-White Manga Paper Flanking Walls */}
        {[-4.82, 4.82].map((wx) => (
          <mesh key={wx} position={[wx, 0.45, 0]} material={entranceWallMat}>
            <boxGeometry args={[7.0, 5.2, 0.2]} />
          </mesh>
        ))}
        <mesh position={[0, 2.38, 0]} material={entranceWallMat}>
          <boxGeometry args={[3.1, 1.65, 0.22]} />
        </mesh>

        {/* Subtle Manga Speed-Line Rays radiating behind the Torii Gate */}
        {SPEED_RAY_ANGLES.map((ang, i) => (
          <mesh
            key={`ray-${i}`}
            position={[Math.cos(ang) * 3.1, 0.2 + Math.sin(ang) * 2.2, 0.115]}
            rotation={[0, 0, ang]}
          >
            <planeGeometry args={[4.4, i % 2 === 0 ? 0.065 : 0.032]} />
            <meshBasicMaterial color="#E5E1D8" />
          </mesh>
        ))}

        {/* Left Full-Bleed Anime Wall Mural (Ronin Ink -> Full Vivid Color on Hover) */}
        <group position={[-3.72, -0.02, 0.16]}>
          <mesh position={[0.05, -0.05, -0.03]}>
            <boxGeometry args={[2.52, 1.56, 0.025]} />
            <meshBasicMaterial color={leftArtHovered ? "#D92D43" : "#0D0E12"} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.52, 1.56, 0.035]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.38, 1.42]} />
            <meshBasicMaterial color="#FAF8F4" />
          </mesh>
          <mesh
            position={[0, 0, 0.026]}
            material={leftMuralMat}
            onPointerOver={(e) => {
              e.stopPropagation();
              setLeftArtHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setLeftArtHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <planeGeometry args={[2.26, 1.3]} />
          </mesh>
          <mesh position={[0, -0.98, 0.02]}>
            <boxGeometry args={[1.48, 0.22, 0.022]} />
            <meshBasicMaterial color={leftArtHovered ? "#0D0E12" : "#FAF8F4"} />
            <Edges color={leftArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.6} />
          </mesh>
          <Text
            position={[0, -0.98, 0.04]}
            font={ZEN_FONT}
            fontSize={0.068}
            letterSpacing={0.18}
            color={leftArtHovered ? "#FAF8F4" : "#0D0E12"}
            anchorX="center"
            anchorY="middle"
          >
            CHAPTER 00 · PROLOGUE
          </Text>
        </group>

        {/* Right Full-Bleed Anime Wall Mural (Sakura Bridge -> Full Vivid Color on Hover) */}
        <group position={[3.72, -0.02, 0.16]}>
          <mesh position={[0.05, -0.05, -0.03]}>
            <boxGeometry args={[2.52, 1.56, 0.025]} />
            <meshBasicMaterial color={rightArtHovered ? "#D92D43" : "#0D0E12"} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.52, 1.56, 0.035]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.38, 1.42]} />
            <meshBasicMaterial color="#FAF8F4" />
          </mesh>
          <mesh
            position={[0, 0, 0.026]}
            material={rightMuralMat}
            onPointerOver={(e) => {
              e.stopPropagation();
              setRightArtHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setRightArtHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <planeGeometry args={[2.26, 1.3]} />
          </mesh>
          <mesh position={[0, -0.98, 0.02]}>
            <boxGeometry args={[1.48, 0.22, 0.022]} />
            <meshBasicMaterial color={rightArtHovered ? "#0D0E12" : "#FAF8F4"} />
            <Edges color={rightArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.6} />
          </mesh>
          <Text
            position={[0, -0.98, 0.04]}
            font={ZEN_FONT}
            fontSize={0.068}
            letterSpacing={0.18}
            color={rightArtHovered ? "#FAF8F4" : "#0D0E12"}
            anchorX="center"
            anchorY="middle"
          >
            CHAPTER 01 · ARCHIVE
          </Text>
        </group>

        {/* === MODERN MANGA TORII GATEWAY === */}
        {/* Pedestal Bases */}
        {[-1.48, 1.48].map((px) => (
          <group key={`pillar-${px}`}>
            <mesh position={[px, floorY + 0.14, 0.22]}>
              <boxGeometry args={[0.42, 0.28, 0.42]} />
              <meshBasicMaterial color="#0D0E12" />
              <Edges color="#FAF8F4" lineWidth={1.2} />
            </mesh>
            {/* Tall Black Ink Torii Pillar */}
            <mesh position={[px, 0.14, 0.22]}>
              <boxGeometry args={[0.24, 3.68, 0.24]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            {/* Subtle Crimson Vertical Pillar Collar Band */}
            <mesh position={[px, 1.18, 0.23]}>
              <boxGeometry args={[0.26, 0.08, 0.26]} />
              <meshBasicMaterial color="#D92D43" />
            </mesh>
          </group>
        ))}

        {/* Lower Tie Beam (Nuki) */}
        <mesh position={[0, 1.44, 0.22]}>
          <boxGeometry args={[4.15, 0.16, 0.2]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        {[-2.08, 2.08].map((cx) => (
          <mesh key={`cap-${cx}`} position={[cx, 1.44, 0.22]}>
            <boxGeometry args={[0.08, 0.18, 0.22]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
        ))}

        {/* Upper Torii Crossbeam (Shimaki) + Bold Crimson Cap (Kasagi) */}
        <mesh position={[0, 1.94, 0.24]}>
          <boxGeometry args={[4.85, 0.2, 0.34]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        <mesh position={[0, 2.09, 0.24]}>
          <boxGeometry args={[5.25, 0.13, 0.38]} />
          <meshBasicMaterial color="#D92D43" />
          <Edges color="#0D0E12" lineWidth={1.6} />
        </mesh>
        {/* Subtle Upturned Torii Wing Ends */}
        {[-2.7, 2.7].map((wx) => (
          <mesh
            key={`wing-${wx}`}
            position={[wx, 2.13, 0.24]}
            rotation={[0, 0, wx < 0 ? -0.18 : 0.18]}
          >
            <boxGeometry args={[0.38, 0.11, 0.38]} />
            <meshBasicMaterial color="#D92D43" />
            <Edges color="#0D0E12" lineWidth={1.4} />
          </mesh>
        ))}

        {/* Central Torii Nameplate Tablet (Gakuzuka) bearing crisp DV Crest */}
        <group position={[0, 1.69, 0.32]} {...bindDoorHover}>
          <mesh position={[0.03, -0.025, -0.015]}>
            <boxGeometry args={[0.78, 0.42, 0.03]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.78, 0.42, 0.05]} />
            <meshBasicMaterial color="#0D0E12" />
            <Edges color="#FAF8F4" lineWidth={1.8} />
          </mesh>
          <Text position={[0, 0.01, 0.04]} font={ANTON_FONT} fontSize={0.26} letterSpacing={0.08} color="#FAF8F4" anchorX="center" anchorY="middle">
            DV
          </Text>
        </group>

        {/* Clean Title Banner Crowned Above Torii */}
        <group position={[0, 2.66, 0.16]}>
          <Text
            position={[0, 0.04, 0.02]}
            font={ANTON_FONT}
            fontSize={0.44}
            letterSpacing={0.06}
            color="#0D0E12"
            anchorX="center"
            anchorY="middle"
          >
            DHANUSH V.
          </Text>
          <mesh position={[0, -0.24, 0.01]}>
            <planeGeometry args={[2.2, 0.045]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
        </group>

        {/* Twin Swaying Japanese Paper Lanterns (Chochin) */}
        <group ref={leftLanternRef} position={[-1.92, 1.36, 0.42]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.42, 14]} />
            <meshBasicMaterial color={hovered ? "#FFF1EE" : "#FAF8F4"} />
            <Edges color="#0D0E12" lineWidth={1.4} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.144, 0.144, 0.08, 14]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh position={[0, -0.19, 0]}>
            <cylinderGeometry args={[0.095, 0.11, 0.05, 12]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, -0.61, 0]}>
            <cylinderGeometry args={[0.11, 0.095, 0.05, 12]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
        </group>

        <group ref={rightLanternRef} position={[1.92, 1.36, 0.42]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.42, 14]} />
            <meshBasicMaterial color={hovered ? "#FFF1EE" : "#FAF8F4"} />
            <Edges color="#0D0E12" lineWidth={1.4} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.144, 0.144, 0.08, 14]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh position={[0, -0.19, 0]}>
            <cylinderGeometry args={[0.095, 0.11, 0.05, 12]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
          <mesh position={[0, -0.61, 0]}>
            <cylinderGeometry args={[0.11, 0.095, 0.05, 12]} />
            <meshBasicMaterial color="#0D0E12" />
          </mesh>
        </group>

        {/* === CRYSTAL-CLEAR DOUBLE GLASS DOORS (Open view straight into WELCOME corridor!) === */}
        <group ref={leftDoorPivot} position={[-doorW, doorY, 0.08]}>
          <group position={[doorW / 2, 0, 0]} {...bindDoorHover}>
            <mesh>
              <boxGeometry args={[doorW - 0.03, doorH - 0.02, 0.03]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.04 : 0.12} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.4} />
            </mesh>
            {/* Outer Kumiko Edge Mullion only (leaves center 100% open & readable) */}
            <mesh position={[-doorW / 2 + 0.22, 0, 0.018]}>
              <boxGeometry args={[0.026, doorH - 0.04, 0.014]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.04, 0.035, 0.016]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.04, 0.26, 0.018]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <group ref={leftHandleRef} position={[doorW * 0.37, -0.04, 0.05]}>
              <mesh>
                <boxGeometry args={[0.046, 0.5, 0.032]} />
                <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
              </mesh>
            </group>
          </group>
        </group>

        <group ref={rightDoorPivot} position={[doorW, doorY, 0.08]}>
          <group position={[-doorW / 2, 0, 0]} {...bindDoorHover}>
            <mesh>
              <boxGeometry args={[doorW - 0.03, doorH - 0.02, 0.03]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.04 : 0.12} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.4} />
            </mesh>
            <mesh position={[doorW / 2 - 0.22, 0, 0.018]}>
              <boxGeometry args={[0.026, doorH - 0.04, 0.014]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.04, 0.035, 0.016]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.04, 0.26, 0.018]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <group ref={rightHandleRef} position={[-doorW * 0.37, -0.04, 0.05]}>
              <mesh>
                <boxGeometry args={[0.046, 0.5, 0.032]} />
                <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Compact Crisp Action Stamp Centered on Door Meeting Seam */}
        <group position={[0, doorY - 0.22, 0.24]} {...bindDoorHover}>
          <mesh position={[0.035, -0.03, -0.015]}>
            <boxGeometry args={[1.08, 0.26, 0.015]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh>
            <boxGeometry args={[1.08, 0.26, 0.022]} />
            <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
            <Edges color="#FAF8F4" lineWidth={1.6} />
          </mesh>
          <Text position={[0, 0, 0.024]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.18} color="#FAF8F4" anchorX="center" anchorY="middle">
            {hovered ? "ENTER HALLWAY →" : "CLICK OR SCROLL →"}
          </Text>
        </group>

        {!reducedMotion && (
          <Sparkles
            count={hovered ? 26 : 12}
            scale={[5.6, 3.2, 1.0]}
            position={[0, 0.2, 0.6]}
            size={hovered ? 2.2 : 1.5}
            speed={hovered ? 0.55 : 0.22}
            color="#D92D43"
          />
        )}
      </group>
    </group>
  );
}

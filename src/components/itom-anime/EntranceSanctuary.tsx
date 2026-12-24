"use client";

import { Edges, Sparkles, Text, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import {
  createInkOutlineMaterial,
  createInkRiftMaterial,
  createMangaCelMaterial,
  createSumiCloudFloorMaterial,
  createVolumetricShaftMaterial,
} from "./corridor/AnimeEntranceShaders";
import { createMangaRevealMaterial } from "./corridor/MangaInkShader";

const ENTRANCE_Z = 18.5;
const ANTON_FONT = "./fonts/Anton-Regular.ttf";
const ZEN_FONT = "./fonts/ZenKakuGothicNew-Bold.ttf";

const FLOATING_STEPS = [
  { z: 22.9, y: -1.86, w: 2.45, h: 0.24, d: 0.88, phase: 0.1 },
  { z: 21.75, y: -1.78, w: 2.38, h: 0.24, d: 0.86, phase: 1.0 },
  { z: 20.6, y: -1.72, w: 2.32, h: 0.24, d: 0.84, phase: 1.9 },
  { z: 19.45, y: -1.68, w: 2.55, h: 0.26, d: 0.92, phase: 2.8 },
];

/**
 * Showcase-Tier Entrance combining:
 * 1. Dimensional Ink-Rift Torii (GLSL halftone/crosshatch cel shading + inverted-hull ink outlines
 *    + swirling crimson sumi-ink portal vortex behind crystal-clear double glass doors)
 * 2. Floating Shrine Steps hovering over a procedural moving Sumi-Ink Cloud Sea
 * 3. Angled 3D Manga Splash Panels flanking in depth (mouse parallax + B&W -> full anime color)
 * 4. Volumetric GLSL god-ray shafts + FOV rush choreography straight into the WELCOME corridor
 */
export default function EntranceSanctuary() {
  const { camera } = useThree();
  const { hasEntered, markEntered } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const leftMuralTex = useTexture("./images/wallpapers/wp-lightning-ronin.jpg");
  const rightMuralTex = useTexture("./images/wallpapers/wp-sakura-bridge.jpg");

  useEffect(() => {
    [leftMuralTex, rightMuralTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [leftMuralTex, rightMuralTex]);

  const {
    leftMuralMat,
    rightMuralMat,
    paperWallMat,
    inkPillarMat,
    crimsonCapMat,
    stepCelMat,
    inkOutlineMat,
    riftMat,
    shaftMat,
    cloudFloorMat,
  } = useMemo(() => {
    return {
      leftMuralMat: createMangaRevealMaterial({ map: leftMuralTex, accent: "#D92D43" }),
      rightMuralMat: createMangaRevealMaterial({ map: rightMuralTex, accent: "#D92D43" }),
      paperWallMat: createMangaCelMaterial({
        baseColor: "#FAF8F4",
        shadowColor: "#E4E0D6",
        inkColor: "#B7B2A7",
        rimColor: "#D92D43",
        dotScale: 36,
        hatchScale: 52,
        rimStrength: 0.08,
      }),
      inkPillarMat: createMangaCelMaterial({
        baseColor: "#14161D",
        shadowColor: "#090A0E",
        inkColor: "#050608",
        rimColor: "#D92D43",
        dotScale: 24,
        hatchScale: 38,
        rimStrength: 0.34,
      }),
      crimsonCapMat: createMangaCelMaterial({
        baseColor: "#D92D43",
        shadowColor: "#8C1524",
        inkColor: "#140709",
        rimColor: "#FAF8F4",
        dotScale: 28,
        hatchScale: 42,
        rimStrength: 0.28,
      }),
      stepCelMat: createMangaCelMaterial({
        baseColor: "#F2EFE9",
        shadowColor: "#C8C3B8",
        inkColor: "#0D0E12",
        rimColor: "#D92D43",
        dotScale: 22,
        hatchScale: 34,
        rimStrength: 0.2,
      }),
      inkOutlineMat: createInkOutlineMaterial({ color: "#0D0E12", thickness: 0.028 }),
      riftMat: createInkRiftMaterial({
        accentColor: "#D92D43",
        inkColor: "#0D0E12",
        secondaryColor: "#E8B04A",
      }),
      shaftMat: createVolumetricShaftMaterial({
        color: "#D92D43",
        opacity: 0.14,
        additive: false,
      }),
      cloudFloorMat: createSumiCloudFloorMaterial({
        paperColor: "#FAF8F4",
        inkColor: "#DEDAD0",
        accentColor: "#D92D43",
      }),
    };
  }, [leftMuralTex, rightMuralTex]);

  useEffect(() => {
    return () => {
      leftMuralMat.dispose();
      rightMuralMat.dispose();
      paperWallMat.dispose();
      inkPillarMat.dispose();
      crimsonCapMat.dispose();
      stepCelMat.dispose();
      inkOutlineMat.dispose();
      riftMat.dispose();
      shaftMat.dispose();
      cloudFloorMat.dispose();
    };
  }, [
    leftMuralMat,
    rightMuralMat,
    paperWallMat,
    inkPillarMat,
    crimsonCapMat,
    stepCelMat,
    inkOutlineMat,
    riftMat,
    shaftMat,
    cloudFloorMat,
  ]);

  const [hovered, setHovered] = useState(false);
  const [leftArtHovered, setLeftArtHovered] = useState(false);
  const [rightArtHovered, setRightArtHovered] = useState(false);
  const [animating, setAnimating] = useState(false);

  const leftDoorPivot = useRef<THREE.Group>(null);
  const rightDoorPivot = useRef<THREE.Group>(null);
  const leftHandleRef = useRef<THREE.Group>(null);
  const rightHandleRef = useRef<THREE.Group>(null);
  const leftSplashRef = useRef<THREE.Group>(null);
  const rightSplashRef = useRef<THREE.Group>(null);
  const stepRefs = useRef<(THREE.Group | null)[]>([]);
  const leftLanternRef = useRef<THREE.Group>(null);
  const rightLanternRef = useRef<THREE.Group>(null);
  const animatingRef = useRef(false);

  useEffect(() => {
    if (hasEntered) {
      animatingRef.current = false;
      return;
    }
    animatingRef.current = false;
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 56;
    persp.updateProjectionMatrix();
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

  useEffect(() => {
    gsap.to([inkPillarMat.uniforms.uHover, crimsonCapMat.uniforms.uHover, cloudFloorMat.uniforms.uHover, stepCelMat.uniforms.uHover], {
      value: hovered || animating ? 1.0 : 0.0,
      duration: 0.45,
      ease: "power2.out",
      overwrite: true,
    });
  }, [hovered, animating, inkPillarMat, crimsonCapMat, cloudFloorMat, stepCelMat]);

  const handleEnter = useCallback(() => {
    if (animatingRef.current || hasEntered) return;
    animatingRef.current = true;
    setAnimating(true);
    document.body.style.cursor = "auto";
    import("@/src/utils/ambientAudio").then(({ ambientAudio }) => {
      ambientAudio.playDoorOpen();
      window.setTimeout(() => ambientAudio.playWhoosh(), 240);
    });
    const persp = camera as THREE.PerspectiveCamera;

    if (reducedMotion) {
      camera.position.set(0, 0.2, 10.0);
      camera.rotation.set(0, 0, 0);
      persp.fov = 56;
      persp.updateProjectionMatrix();
      setAnimating(false);
      markEntered();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        persp.fov = 56;
        persp.updateProjectionMatrix();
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
      tl.to(leftDoorPivot.current.rotation, { y: -Math.PI * 0.58, duration: 0.85, ease: "power2.out" }, 0.12);
    }
    if (rightDoorPivot.current) {
      tl.to(rightDoorPivot.current.rotation, { y: Math.PI * 0.58, duration: 0.85, ease: "power2.out" }, 0.12);
    }
    if (leftSplashRef.current) {
      tl.to(leftSplashRef.current.position, { x: -5.4, z: 1.4, duration: 0.9, ease: "power2.in" }, 0.2);
    }
    if (rightSplashRef.current) {
      tl.to(rightSplashRef.current.position, { x: 5.4, z: 1.4, duration: 0.9, ease: "power2.in" }, 0.2);
    }

    // FOV rush through the Torii ink-rift straight into the WELCOME corridor
    tl.to(
      persp,
      { fov: 68, duration: 0.72, ease: "power2.in", onUpdate: () => persp.updateProjectionMatrix() },
      0.24
    )
      .to(
        persp,
        { fov: 56, duration: 0.7, ease: "power3.out", onUpdate: () => persp.updateProjectionMatrix() },
        0.96
      )
      .to(camera.position, { x: 0, y: 0.18, z: 10.0, duration: 1.48, ease: "power2.inOut" }, 0.22)
      .to(camera.rotation, { x: 0, y: 0, z: 0, duration: 1.0, ease: "power2.out" }, 0.22);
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
    if (hasEntered) return;
    const t = state.clock.elapsedTime;

    riftMat.uniforms.uTime.value = t;
    riftMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      riftMat.uniforms.uIntensity.value,
      hovered || animating ? 1.0 : 0.48,
      0.08
    );
    shaftMat.uniforms.uTime.value = t;
    shaftMat.uniforms.uOpacity.value = hovered ? 0.2 : 0.11;
    cloudFloorMat.uniforms.uTime.value = t;

    // Dynamic mouse-tracked cel light direction for live comic shading!
    const lx = -0.45 + state.pointer.x * 0.6;
    const ly = 0.72 + state.pointer.y * 0.28;
    paperWallMat.uniforms.uLightDir.value.set(lx, ly, 0.55).normalize();
    inkPillarMat.uniforms.uLightDir.value.set(lx, ly, 0.55).normalize();
    crimsonCapMat.uniforms.uLightDir.value.set(lx, ly, 0.55).normalize();
    stepCelMat.uniforms.uLightDir.value.set(lx, ly, 0.55).normalize();

    if (animating || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -(state.pointer.x * Math.PI) / 54, 4.2, dt);
    camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, (state.pointer.y * Math.PI) / 72, 4.2, dt);

    // Floating shrine steps bob gently over the sumi-ink cloud sea
    stepRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const spec = FLOATING_STEPS[idx];
      grp.position.y = spec.y + Math.sin(t * 1.15 + spec.phase) * 0.045;
      grp.rotation.x = Math.cos(t * 0.8 + spec.phase) * 0.015;
    });

    // Subtle manga splash panel depth lean on mouse move
    if (leftSplashRef.current) {
      leftSplashRef.current.rotation.y = THREE.MathUtils.damp(
        leftSplashRef.current.rotation.y,
        0.24 + state.pointer.x * 0.08,
        4,
        dt
      );
      leftSplashRef.current.position.y = 0.06 + Math.sin(t * 0.9) * 0.05;
    }
    if (rightSplashRef.current) {
      rightSplashRef.current.rotation.y = THREE.MathUtils.damp(
        rightSplashRef.current.rotation.y,
        -0.24 + state.pointer.x * 0.08,
        4,
        dt
      );
      rightSplashRef.current.position.y = 0.04 + Math.cos(t * 0.95) * 0.05;
    }

    if (leftLanternRef.current) leftLanternRef.current.rotation.z = Math.sin(t * 1.4) * 0.045;
    if (rightLanternRef.current) rightLanternRef.current.rotation.z = Math.cos(t * 1.25) * 0.045;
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
      import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playHover());
      if (!animating) document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "auto";
    },
  };

  return (
    <group>
      {/* Procedural Moving Sumi-Ink Cloud Sea Beneath Floating Shrine Steps */}
      <mesh position={[0, -2.02, 19.8]} rotation={[-Math.PI / 2, 0, 0]} material={cloudFloorMat}>
        <planeGeometry args={[26, 22]} />
      </mesh>

      {/* Floating Cel-Shaded Shrine Steps with Inverted-Hull Ink Outlines */}
      {FLOATING_STEPS.map((st, idx) => (
        <group
          key={`step-${idx}`}
          ref={(el) => {
            stepRefs.current[idx] = el;
          }}
          position={[0, st.y, st.z]}
        >
          <mesh material={stepCelMat}>
            <boxGeometry args={[st.w, st.h, st.d]} />
          </mesh>
          <mesh material={inkOutlineMat}>
            <boxGeometry args={[st.w, st.h, st.d]} />
          </mesh>
          {/* Thin Crimson Runner Accent Bar on Top of Each Floating Step */}
          <mesh position={[0, st.h / 2 + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[st.w - 0.16, 0.06]} />
            <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
          </mesh>
        </group>
      ))}

      <group position={[0, 0, ENTRANCE_Z]}>
        {/* Cel-Shaded Halftone/Crosshatch Manga Paper Backdrop Walls */}
        {[-4.92, 4.92].map((wx) => (
          <mesh key={wx} position={[wx, 0.48, -0.05]} material={paperWallMat}>
            <boxGeometry args={[7.2, 5.8, 0.18]} />
          </mesh>
        ))}
        <mesh position={[0, 2.52, -0.05]} material={paperWallMat}>
          <boxGeometry args={[3.15, 1.85, 0.2]} />
        </mesh>

        {/* Subtle Volumetric GLSL God-Ray Shafts pouring diagonally across the Torii */}
        <mesh position={[-1.4, 0.85, 1.1]} rotation={[0.08, 0, -0.34]} material={shaftMat}>
          <planeGeometry args={[2.1, 6.2]} />
        </mesh>
        <mesh position={[1.2, 0.75, 0.95]} rotation={[0.06, 0, -0.3]} material={shaftMat}>
          <planeGeometry args={[1.4, 5.8]} />
        </mesh>

        {/* Animated Swirling Dimensional Ink-Rift Portal Ring Framing Behind the Clear Doors */}
        <mesh position={[0, -0.1, 0.03]} material={riftMat}>
          <planeGeometry args={[6.4, 6.4]} />
        </mesh>

        {/* Floating Angled Left Manga Splash Panel (Ronin -> Full Color on Hover) */}
        <group
          ref={leftSplashRef}
          position={[-3.72, 0.06, 0.52]}
          rotation={[0, 0.24, -0.03]}
        >
          <mesh position={[0.07, -0.07, -0.04]} material={crimsonCapMat}>
            <boxGeometry args={[2.46, 1.56, 0.03]} />
          </mesh>
          <mesh position={[0, 0, -0.015]} material={inkPillarMat}>
            <boxGeometry args={[2.46, 1.56, 0.04]} />
          </mesh>
          <mesh position={[0, 0, -0.015]} material={inkOutlineMat}>
            <boxGeometry args={[2.46, 1.56, 0.04]} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.32, 1.42]} />
            <meshBasicMaterial color="#FAF8F4" />
          </mesh>
          <mesh
            position={[0, 0, 0.028]}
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
            <planeGeometry args={[2.2, 1.3]} />
          </mesh>
          <mesh position={[0, -0.96, 0.03]}>
            <boxGeometry args={[1.48, 0.22, 0.024]} />
            <meshBasicMaterial color={leftArtHovered ? "#0D0E12" : "#FAF8F4"} />
            <Edges color={leftArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.8} />
          </mesh>
          <Text
            position={[0, -0.96, 0.05]}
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

        {/* Floating Angled Right Manga Splash Panel (Sakura Bridge -> Full Color on Hover) */}
        <group
          ref={rightSplashRef}
          position={[3.72, 0.04, 0.52]}
          rotation={[0, -0.24, 0.03]}
        >
          <mesh position={[-0.07, -0.07, -0.04]} material={crimsonCapMat}>
            <boxGeometry args={[2.46, 1.56, 0.03]} />
          </mesh>
          <mesh position={[0, 0, -0.015]} material={inkPillarMat}>
            <boxGeometry args={[2.46, 1.56, 0.04]} />
          </mesh>
          <mesh position={[0, 0, -0.015]} material={inkOutlineMat}>
            <boxGeometry args={[2.46, 1.56, 0.04]} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.32, 1.42]} />
            <meshBasicMaterial color="#FAF8F4" />
          </mesh>
          <mesh
            position={[0, 0, 0.028]}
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
            <planeGeometry args={[2.2, 1.3]} />
          </mesh>
          <mesh position={[0, -0.96, 0.03]}>
            <boxGeometry args={[1.48, 0.22, 0.024]} />
            <meshBasicMaterial color={rightArtHovered ? "#0D0E12" : "#FAF8F4"} />
            <Edges color={rightArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.8} />
          </mesh>
          <Text
            position={[0, -0.96, 0.05]}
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

        {/* === CEL-SHADED TORII GATEWAY WITH INVERTED-HULL INK OUTLINES === */}
        {[-1.48, 1.48].map((px) => (
          <group key={`pillar-${px}`}>
            <group position={[px, floorY + 0.14, 0.22]}>
              <mesh material={inkPillarMat}>
                <boxGeometry args={[0.42, 0.28, 0.42]} />
              </mesh>
              <mesh material={inkOutlineMat}>
                <boxGeometry args={[0.42, 0.28, 0.42]} />
              </mesh>
            </group>
            <group position={[px, 0.14, 0.22]}>
              <mesh material={inkPillarMat}>
                <boxGeometry args={[0.24, 3.68, 0.24]} />
              </mesh>
              <mesh material={inkOutlineMat}>
                <boxGeometry args={[0.24, 3.68, 0.24]} />
              </mesh>
            </group>
            <mesh position={[px, 1.18, 0.23]} material={crimsonCapMat}>
              <boxGeometry args={[0.27, 0.09, 0.27]} />
            </mesh>
          </group>
        ))}

        {/* Lower Tie Beam (Nuki) */}
        <group position={[0, 1.44, 0.22]}>
          <mesh material={inkPillarMat}>
            <boxGeometry args={[4.15, 0.16, 0.2]} />
          </mesh>
          <mesh material={inkOutlineMat}>
            <boxGeometry args={[4.15, 0.16, 0.2]} />
          </mesh>
        </group>
        {[-2.08, 2.08].map((cx) => (
          <mesh key={`cap-${cx}`} position={[cx, 1.44, 0.22]} material={crimsonCapMat}>
            <boxGeometry args={[0.09, 0.19, 0.23]} />
          </mesh>
        ))}

        {/* Upper Torii Crossbeam + Crimson Cel-Shaded Kasagi Cap */}
        <group position={[0, 1.94, 0.24]}>
          <mesh material={inkPillarMat}>
            <boxGeometry args={[4.85, 0.2, 0.34]} />
          </mesh>
          <mesh material={inkOutlineMat}>
            <boxGeometry args={[4.85, 0.2, 0.34]} />
          </mesh>
        </group>
        <group position={[0, 2.1, 0.24]}>
          <mesh material={crimsonCapMat}>
            <boxGeometry args={[5.25, 0.14, 0.38]} />
          </mesh>
          <mesh material={inkOutlineMat}>
            <boxGeometry args={[5.25, 0.14, 0.38]} />
          </mesh>
        </group>
        {[-2.7, 2.7].map((wx) => (
          <group key={`wing-${wx}`} position={[wx, 2.14, 0.24]} rotation={[0, 0, wx < 0 ? -0.18 : 0.18]}>
            <mesh material={crimsonCapMat}>
              <boxGeometry args={[0.38, 0.12, 0.38]} />
            </mesh>
            <mesh material={inkOutlineMat}>
              <boxGeometry args={[0.38, 0.12, 0.38]} />
            </mesh>
          </group>
        ))}

        {/* Central Torii Tablet (Gakuzuka) bearing crisp DV Crest */}
        <group position={[0, 1.69, 0.32]} {...bindDoorHover}>
          <mesh position={[0.03, -0.025, -0.015]} material={crimsonCapMat}>
            <boxGeometry args={[0.78, 0.42, 0.03]} />
          </mesh>
          <mesh material={inkPillarMat}>
            <boxGeometry args={[0.78, 0.42, 0.05]} />
            <Edges color="#FAF8F4" lineWidth={1.8} />
          </mesh>
          <Text position={[0, 0.01, 0.04]} font={ANTON_FONT} fontSize={0.26} letterSpacing={0.08} color="#FAF8F4" anchorX="center" anchorY="middle">
            DV
          </Text>
        </group>

        {/* Crown Title Banner above Torii */}
        <group position={[0, 2.68, 0.18]}>
          <Text
            position={[0, 0.04, 0.02]}
            font={ANTON_FONT}
            fontSize={0.46}
            letterSpacing={0.06}
            color="#0D0E12"
            anchorX="center"
            anchorY="middle"
          >
            DHANUSH V.
          </Text>
          <mesh position={[0, -0.24, 0.01]}>
            <planeGeometry args={[2.3, 0.048]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
        </group>

        {/* Twin Swaying Japanese Paper Lanterns */}
        {[
          { ref: leftLanternRef, x: -1.92 },
          { ref: rightLanternRef, x: 1.92 },
        ].map(({ ref, x }, idx) => (
          <group key={`lnt-${idx}`} ref={ref} position={[x, 1.36, 0.42]}>
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, -0.4, 0]} material={stepCelMat}>
              <cylinderGeometry args={[0.14, 0.14, 0.42, 14]} />
              <Edges color="#0D0E12" lineWidth={1.4} />
            </mesh>
            <mesh position={[0, -0.4, 0]} material={crimsonCapMat}>
              <cylinderGeometry args={[0.144, 0.144, 0.085, 14]} />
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
        ))}

        {/* Crystal-Clear Double Glass Doors (open sightline straight into WELCOME hallway!) */}
        <group ref={leftDoorPivot} position={[-doorW, doorY, 0.08]}>
          <group position={[doorW / 2, 0, 0]} {...bindDoorHover}>
            <mesh>
              <boxGeometry args={[doorW - 0.03, doorH - 0.02, 0.03]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.03 : 0.1} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.5} />
            </mesh>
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
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.03 : 0.1} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.5} />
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

        {/* Action Stamp Centered on Door Seam */}
        <group position={[0, doorY - 0.22, 0.26]} {...bindDoorHover}>
          <mesh position={[0.035, -0.03, -0.015]} material={crimsonCapMat}>
            <boxGeometry args={[1.12, 0.26, 0.015]} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.12, 0.26, 0.022]} />
            <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
            <Edges color="#FAF8F4" lineWidth={1.6} />
          </mesh>
          <Text position={[0, 0, 0.024]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.18} color="#FAF8F4" anchorX="center" anchorY="middle">
            {hovered ? "ENTER HALLWAY →" : "CLICK OR SCROLL →"}
          </Text>
        </group>

        {!reducedMotion && (
          <Sparkles
            count={hovered ? 32 : 16}
            scale={[6.4, 3.6, 1.4]}
            position={[0, 0.2, 0.7]}
            size={hovered ? 2.4 : 1.6}
            speed={hovered ? 0.65 : 0.24}
            color="#D92D43"
          />
        )}
      </group>
    </group>
  );
}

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

/**
 * Polished Manga-Panel Gallery Entrance (`Z = 18.5`):
 * - Matches the exact #FAF8F4 paper + #0D0E12 heavy ink + #D92D43 crimson slash identity of the site
 * - Crystal-clear double glass doors framed in bold manga borders so the bright WELCOME corridor
 *   is visible immediately from frame 1 (zero muddy blur or mismatched textures blocking sightlines)
 * - Diagonal crimson katana-slash seam accents echo the DV logo mark
 * - Hover snaps borders & handles crimson and parts the doors cleanly into the corridor
 */
export default function EntranceSanctuary() {
  const { camera } = useThree();
  const { hasEntered, markEntered } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const floorTex = useTexture("./textures/hallway/floor-wood-painted.webp");
  const wallTex = useTexture("./textures/hallway/school-wall-painted.webp");
  const leftScrollTex = useTexture("./images/gallery/kakejiku-cranes.jpg");
  const rightPlateTex = useTexture("./images/wallpapers/wp-monorail.jpg");

  useEffect(() => {
    [floorTex, wallTex].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 3);
    });
    [leftScrollTex, rightPlateTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [floorTex, wallTex, leftScrollTex, rightPlateTex]);

  const leftScrollMat = useMemo(
    () => createMangaRevealMaterial({ map: leftScrollTex, accent: "#D92D43" }),
    [leftScrollTex]
  );
  const rightPlateMat = useMemo(
    () => createMangaRevealMaterial({ map: rightPlateTex, accent: "#D92D43" }),
    [rightPlateTex]
  );
  const entranceFloorMat = useMemo(
    () =>
      createMonoArchMaterial({
        map: floorTex,
        darkHex: "#C7C3BA",
        lightHex: "#F4F2EC",
        repeatX: 2.5,
        repeatY: 3.5,
      }),
    [floorTex]
  );
  const entranceWallMat = useMemo(
    () =>
      createMonoArchMaterial({
        map: wallTex,
        darkHex: "#E3E0D8",
        lightHex: "#FAF8F4",
        repeatX: 3,
        repeatY: 1,
      }),
    [wallTex]
  );

  useEffect(() => {
    return () => {
      leftScrollMat.dispose();
      rightPlateMat.dispose();
      entranceFloorMat.dispose();
      entranceWallMat.dispose();
    };
  }, [leftScrollMat, rightPlateMat, entranceFloorMat, entranceWallMat]);

  const [hovered, setHovered] = useState(false);
  const [leftArtHovered, setLeftArtHovered] = useState(false);
  const [rightArtHovered, setRightArtHovered] = useState(false);
  const [animating, setAnimating] = useState(false);

  const leftDoorPivot = useRef<THREE.Group>(null);
  const rightDoorPivot = useRef<THREE.Group>(null);
  const leftHandleRef = useRef<THREE.Group>(null);
  const rightHandleRef = useRef<THREE.Group>(null);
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
    gsap.to(leftScrollMat.uniforms.uProgress, {
      value: leftArtHovered || hovered || animating ? 1.0 : 0.0,
      duration: 0.65,
      ease: "power2.out",
      overwrite: true,
    });
  }, [leftArtHovered, hovered, animating, leftScrollMat]);

  useEffect(() => {
    gsap.to(rightPlateMat.uniforms.uProgress, {
      value: rightArtHovered || hovered || animating ? 1.0 : 0.0,
      duration: 0.65,
      ease: "power2.out",
      overwrite: true,
    });
  }, [rightArtHovered, hovered, animating, rightPlateMat]);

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
    if (hasEntered || animating || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -(state.pointer.x * Math.PI) / 58, 4.2, dt);
    camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, (state.pointer.y * Math.PI) / 76, 4.2, dt);
  });

  if (hasEntered) return null;

  const floorY = -1.78;
  const doorW = 1.24;
  const doorH = 2.84;
  const doorY = floorY + doorH / 2 + 0.04;

  return (
    <group>
      {/* Crisp B&W Manga Atrium Floor + Ink Runner Path */}
      <mesh position={[0, floorY, 19.0]} rotation={[-Math.PI / 2, 0, 0]} material={entranceFloorMat}>
        <planeGeometry args={[14, 18]} />
      </mesh>
      <mesh position={[0, floorY + 0.01, 19.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.56, 15.5]} />
        <meshBasicMaterial color={hovered ? "#FFF7F7" : "#FAF8F4"} />
        <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.0} />
      </mesh>
      {/* Sharp Crimson Offset Accent Line along Runner Edge */}
      <mesh position={[1.34, floorY + 0.008, 19.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 15.5]} />
        <meshBasicMaterial color="#D92D43" />
      </mesh>

      <group position={[0, 0, ENTRANCE_Z]}>
        {/* Clean Off-White Manga Walls */}
        {[-4.75, 4.75].map((wx) => (
          <mesh key={wx} position={[wx, 0.4, 0]} material={entranceWallMat}>
            <boxGeometry args={[7.0, 4.6, 0.2]} />
          </mesh>
        ))}
        <mesh position={[0, 2.15, 0]} material={entranceWallMat}>
          <boxGeometry args={[2.9, 1.4, 0.22]} />
        </mesh>

        {/* Left Flanking Exhibition Scroll (B&W -> Full Color on Hover) */}
        <group position={[-3.08, 0.02, 0.16]}>
          <mesh position={[0, 0.07, -0.02]}>
            <boxGeometry args={[1.44, 2.16, 0.03]} />
            <meshBasicMaterial color={leftArtHovered ? "#D92D43" : "#0D0E12"} />
          </mesh>
          <mesh
            position={[0, 0.07, 0.02]}
            material={leftScrollMat}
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
            <planeGeometry args={[1.3, 2.02]} />
          </mesh>
          <mesh position={[0, -1.24, 0.02]}>
            <boxGeometry args={[1.18, 0.2, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" />
            <Edges color={leftArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.6} />
          </mesh>
          <Text position={[0, -1.24, 0.04]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.16} color="#0D0E12" anchorX="center" anchorY="middle">
            ARCHIVE · 00
          </Text>
        </group>

        {/* Right Flanking Framed Plate (B&W -> Full Color on Hover) */}
        <group position={[3.22, 0.04, 0.16]}>
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[2.16, 1.38, 0.03]} />
            <meshBasicMaterial color={rightArtHovered ? "#D92D43" : "#0D0E12"} />
          </mesh>
          <mesh position={[0, 0, 0.004]}>
            <planeGeometry args={[2.04, 1.26]} />
            <meshBasicMaterial color="#FAF8F4" />
          </mesh>
          <mesh
            position={[0, 0, 0.022]}
            material={rightPlateMat}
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
            <planeGeometry args={[1.9, 1.12]} />
          </mesh>
          <mesh position={[0, -0.84, 0.02]}>
            <boxGeometry args={[1.38, 0.2, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" />
            <Edges color={rightArtHovered ? "#D92D43" : "#0D0E12"} lineWidth={1.6} />
          </mesh>
          <Text position={[0, -0.84, 0.04]} font={ZEN_FONT} fontSize={0.068} letterSpacing={0.16} color="#0D0E12" anchorX="center" anchorY="middle">
            GALLERY · 01
          </Text>
        </group>

        {/* Heavy Ink Manga Portico Frame + Crimson Offset Shadow Slab */}
        <mesh position={[0.08, doorY - 0.06, 0.02]}>
          <boxGeometry args={[2.92, doorH + 0.26, 0.04]} />
          <meshBasicMaterial color="#D92D43" transparent opacity={0.92} />
        </mesh>
        <mesh position={[-1.36, doorY, 0.1]}>
          <boxGeometry args={[0.18, doorH + 0.22, 0.24]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        <mesh position={[1.36, doorY, 0.1]}>
          <boxGeometry args={[0.18, doorH + 0.22, 0.24]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>
        <mesh position={[0, doorY + doorH / 2 + 0.11, 0.1]}>
          <boxGeometry args={[2.92, 0.2, 0.24]} />
          <meshBasicMaterial color="#0D0E12" />
        </mesh>

        {/* Bold Manga Stamp Nameplate (matches DV logo #0D0E12 + #D92D43 hard offset shadow) */}
        <group position={[0, 1.68, 0.18]}>
          <mesh position={[0.07, -0.06, -0.02]}>
            <boxGeometry args={[3.44, 0.54, 0.04]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh>
            <boxGeometry args={[3.44, 0.54, 0.06]} />
            <meshBasicMaterial color={hovered ? "#0D0E12" : "#FAF8F4"} />
            <Edges color="#0D0E12" lineWidth={2.4} />
          </mesh>
          <Text position={[0, 0.08, 0.045]} font={ANTON_FONT} fontSize={0.21} letterSpacing={0.05} color={hovered ? "#FAF8F4" : "#0D0E12"} anchorX="center">
            DHANUSH V. · PORTFOLIO
          </Text>
          <Text position={[0, -0.14, 0.045]} font={ZEN_FONT} fontSize={0.062} letterSpacing={0.2} color={hovered ? "#D92D43" : "#52525B"} anchorX="center">
            {hovered ? "ENTER HALLWAY · CLICK OR SCROLL" : "CLICK DOORS OR SCROLL DOWN"}
          </Text>
        </group>

        {/* Crystal-Clear Manga-Panel Double Doors (open sightline straight down the WELCOME hall!) */}
        <group ref={leftDoorPivot} position={[-doorW, doorY, 0.08]}>
          <group
            position={[doorW / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              handleEnter();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
              if (!animating) document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <mesh>
              <boxGeometry args={[doorW - 0.04, doorH - 0.02, 0.03]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.04 : 0.14} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.6} />
            </mesh>
            {/* Minimal Manga Header & Kick Panel */}
            <mesh position={[0, doorH / 2 - 0.14, 0.018]}>
              <boxGeometry args={[doorW - 0.06, 0.045, 0.016]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.06, 0.28, 0.018]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            {/* Signature Crimson Katana-Slash Bar echoing the DV Logo */}
            <mesh position={[0.14, 0.15, 0.022]} rotation={[0, 0, -0.45]}>
              <boxGeometry args={[0.045, 1.35, 0.012]} />
              <meshBasicMaterial color="#D92D43" transparent opacity={hovered ? 0.95 : 0.72} />
            </mesh>
            <group ref={leftHandleRef} position={[doorW * 0.36, -0.04, 0.05]}>
              <mesh>
                <boxGeometry args={[0.048, 0.52, 0.034]} />
                <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
              </mesh>
            </group>
          </group>
        </group>

        <group ref={rightDoorPivot} position={[doorW, doorY, 0.08]}>
          <group
            position={[-doorW / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              handleEnter();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
              if (!animating) document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <mesh>
              <boxGeometry args={[doorW - 0.04, doorH - 0.02, 0.03]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={hovered ? 0.04 : 0.14} />
              <Edges color={hovered ? "#D92D43" : "#0D0E12"} lineWidth={2.6} />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.14, 0.018]}>
              <boxGeometry args={[doorW - 0.06, 0.045, 0.016]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.18, 0.018]}>
              <boxGeometry args={[doorW - 0.06, 0.28, 0.018]} />
              <meshBasicMaterial color="#0D0E12" />
            </mesh>
            <mesh position={[-0.14, -0.15, 0.022]} rotation={[0, 0, -0.45]}>
              <boxGeometry args={[0.045, 1.35, 0.012]} />
              <meshBasicMaterial color="#D92D43" transparent opacity={hovered ? 0.95 : 0.72} />
            </mesh>
            <group ref={rightHandleRef} position={[-doorW * 0.36, -0.04, 0.05]}>
              <mesh>
                <boxGeometry args={[0.048, 0.52, 0.034]} />
                <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Compact Crisp Manga Action Button Centered on Meeting Seam */}
        <group
          position={[0, doorY - 0.2, 0.18]}
          onClick={(e) => {
            e.stopPropagation();
            handleEnter();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            if (!animating) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <mesh position={[0.035, -0.03, -0.015]}>
            <boxGeometry args={[0.88, 0.24, 0.015]} />
            <meshBasicMaterial color="#D92D43" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.88, 0.24, 0.022]} />
            <meshBasicMaterial color={hovered ? "#D92D43" : "#0D0E12"} />
            <Edges color="#FAF8F4" lineWidth={1.6} />
          </mesh>
          <Text position={[0, 0, 0.022]} font={ZEN_FONT} fontSize={0.064} letterSpacing={0.18} color="#FAF8F4" anchorX="center" anchorY="middle">
            ENTER →
          </Text>
        </group>

        {hovered && !reducedMotion && (
          <Sparkles count={18} scale={[2.6, 2.4, 0.6]} position={[0, 0, 0.35]} size={2.0} speed={0.55} color="#D92D43" />
        )}
      </group>
    </group>
  );
}

"use client";

import { Edges, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentProps, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createInkOutlineMaterial,
  createInkRiftMaterial,
  createMangaCelMaterial,
  createVolumetricShaftMaterial,
} from "../../itom-anime/corridor/AnimeEntranceShaders";

const FLOATING_STONES = [
  { pos: [-2.4, -2.55, -0.05] as [number, number, number], size: [1.15, 0.72, 0.28] as [number, number, number], rot: -0.06, phase: 0.2 },
  { pos: [2.45, -2.45, -0.08] as [number, number, number], size: [1.05, 0.68, 0.26] as [number, number, number], rot: 0.08, phase: 1.4 },
  { pos: [-1.85, 2.38, -0.04] as [number, number, number], size: [0.92, 0.6, 0.22] as [number, number, number], rot: 0.05, phase: 2.3 },
  { pos: [2.05, 2.32, -0.06] as [number, number, number], size: [1.08, 0.62, 0.24] as [number, number, number], rot: -0.07, phase: 3.6 },
];

/**
 * Upgraded Opening Shoji-Torii Hall (`ShojiDoorModel`):
 * - Cel-shaded halftone/crosshatch stone threshold & Torii gateway with inverted-hull ink outlines
 * - Floating cel-shaded shrine stones flanking the approach with gentle zero-gravity bob
 * - Swirling crimson/amber GLSL Ink-Rift Ring framing the doorway opening (accelerates on scroll!)
 * - Additive GLSL volumetric god-ray light shafts pouring out as the Shoji door swings inward
 * - Exact original scroll beats kept intact (`0.38 -> 0.50` handle, `0.48 -> 0.62` swing)
 */
const ShojiDoorModel = (props: ComponentProps<"group">) => {
  const handleRef = useRef<THREE.Group>(null);
  const doorPivotRef = useRef<THREE.Group>(null);
  const portalGlowRef = useRef<THREE.Mesh>(null);
  const portalLightRef = useRef<THREE.PointLight>(null);
  const stoneRefs = useRef<(THREE.Group | null)[]>([]);

  const data = useScroll();
  const doorW = 2.4;
  const doorH = 3.6;

  const { glowTexture, stoneCelMat, crimsonCelMat, inkOutlineMat, riftMat, shaftMat } = useMemo(() => {
    let tex: THREE.CanvasTexture | null = null;
    if (typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
        g.addColorStop(0, "rgba(255, 247, 237, 1)");
        g.addColorStop(0.32, "rgba(253, 186, 116, 0.72)");
        g.addColorStop(0.62, "rgba(217, 45, 67, 0.35)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }
      tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
    }

    return {
      glowTexture: tex,
      stoneCelMat: createMangaCelMaterial({
        baseColor: "#2C3142",
        shadowColor: "#171B26",
        inkColor: "#090A0E",
        rimColor: "#D92D43",
        dotScale: 24,
        hatchScale: 34,
        rimStrength: 0.28,
      }),
      crimsonCelMat: createMangaCelMaterial({
        baseColor: "#C8273B",
        shadowColor: "#6B111C",
        inkColor: "#120608",
        rimColor: "#FDE68A",
        dotScale: 28,
        hatchScale: 42,
        rimStrength: 0.32,
      }),
      inkOutlineMat: createInkOutlineMaterial({ color: "#0B0C10", thickness: 0.032 }),
      riftMat: createInkRiftMaterial({
        accentColor: "#D92D43",
        inkColor: "#09090D",
        secondaryColor: "#F59E0B",
      }),
      shaftMat: createVolumetricShaftMaterial({
        color: "#FDBA74",
        opacity: 0.26,
        additive: true,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      glowTexture?.dispose();
      stoneCelMat.dispose();
      crimsonCelMat.dispose();
      inkOutlineMat.dispose();
      riftMat.dispose();
      shaftMat.dispose();
    };
  }, [glowTexture, stoneCelMat, crimsonCelMat, inkOutlineMat, riftMat, shaftMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const b = data.range(0.38, 0.12);
    const c = data.range(0.48, 0.14);

    if (handleRef.current) {
      handleRef.current.rotation.z = -0.5 * Math.PI * b;
    }
    if (doorPivotRef.current) {
      doorPivotRef.current.rotation.y = 0.54 * Math.PI * c;
    }
    if (portalGlowRef.current) {
      const mat = portalGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + 0.75 * c;
    }
    if (portalLightRef.current) {
      portalLightRef.current.intensity = 18 + 58 * c;
    }

    // Drive Ink-Rift vortex, god rays & cel rim glow dynamically with scroll progress
    riftMat.uniforms.uTime.value = t;
    riftMat.uniforms.uIntensity.value = 0.35 + 0.65 * Math.max(b, c);
    shaftMat.uniforms.uTime.value = t;
    shaftMat.uniforms.uOpacity.value = 0.14 + 0.34 * c;
    stoneCelMat.uniforms.uHover.value = 0.3 * b + 0.7 * c;
    crimsonCelMat.uniforms.uHover.value = 0.4 * b + 0.6 * c;

    stoneRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const spec = FLOATING_STONES[idx];
      grp.position.z = spec.pos[2] + Math.sin(t * 1.15 + spec.phase) * 0.12;
      grp.rotation.z = spec.rot + Math.cos(t * 0.8 + spec.phase) * 0.025;
    });
  });

  return (
    <group {...props}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {/* 1. Cel-Shaded Halftone Stone Threshold Surround with Crisp Ink Edges */}
        <mesh receiveShadow position={[-doorW / 2 - 1.9, 0, -0.18]} material={stoneCelMat}>
          <boxGeometry args={[3.8, doorH + 3.6, 0.34]} />
          <Edges color="#D92D43" lineWidth={0.9} />
        </mesh>
        <mesh receiveShadow position={[doorW / 2 + 1.9, 0, -0.18]} material={stoneCelMat}>
          <boxGeometry args={[3.8, doorH + 3.6, 0.34]} />
          <Edges color="#D92D43" lineWidth={0.9} />
        </mesh>
        <mesh receiveShadow position={[0, doorH / 2 + 0.95, -0.18]} material={stoneCelMat}>
          <boxGeometry args={[doorW, 1.9, 0.34]} />
        </mesh>
        <mesh receiveShadow position={[0, -doorH / 2 - 0.95, -0.18]} material={stoneCelMat}>
          <boxGeometry args={[doorW, 1.9, 0.34]} />
        </mesh>

        {/* Floating Cel-Shaded Shrine Steps with Inverted-Hull Ink Outlines */}
        {FLOATING_STONES.map((st, idx) => (
          <group
            key={`fstone-${idx}`}
            ref={(el) => {
              stoneRefs.current[idx] = el;
            }}
            position={st.pos}
            rotation={[0, 0, st.rot]}
          >
            <mesh material={stoneCelMat}>
              <boxGeometry args={st.size} />
            </mesh>
            <mesh material={inkOutlineMat}>
              <boxGeometry args={st.size} />
            </mesh>
          </group>
        ))}

        {/* Raised stone step & dark moss trim */}
        <mesh receiveShadow position={[0, -doorH / 2 - 0.26, 0.04]} material={stoneCelMat}>
          <boxGeometry args={[doorW + 1.4, 0.42, 0.16]} />
          <Edges color="#090A0E" lineWidth={1.6} />
        </mesh>
        <mesh receiveShadow position={[-doorW / 2 - 0.42, -doorH / 2 - 0.5, 0.01]}>
          <boxGeometry args={[0.9, 0.55, 0.1]} />
          <meshStandardMaterial color="#21352C" roughness={0.95} />
          <Edges color="#090A0E" lineWidth={1.4} />
        </mesh>
        <mesh receiveShadow position={[doorW / 2 + 0.42, -doorH / 2 - 0.5, 0.01]}>
          <boxGeometry args={[0.9, 0.55, 0.1]} />
          <meshStandardMaterial color="#21352C" roughness={0.95} />
          <Edges color="#090A0E" lineWidth={1.4} />
        </mesh>

        {/* 2. Swirling Dimensional Ink-Rift Portal Ring framing the Shoji Threshold */}
        <mesh position={[0, 0.04, 0.14]} material={riftMat}>
          <planeGeometry args={[5.9, 5.9]} />
        </mesh>

        {/* 3. Volumetric GLSL God-Ray Light Shafts rising out of the Opening Portal */}
        <mesh position={[-0.65, 0.45, 2.1]} rotation={[0.45, 0.22, -0.28]} material={shaftMat}>
          <planeGeometry args={[1.4, 4.8]} />
        </mesh>
        <mesh position={[0.7, 0.35, 2.0]} rotation={[0.42, -0.2, 0.26]} material={shaftMat}>
          <planeGeometry args={[1.2, 4.4]} />
        </mesh>

        {/* 4. Cel-Shaded Torii Cedar & Crimson Lacquer Outer Frame + Inverted-Hull Outlines */}
        {[-doorW / 2 - 0.14, doorW / 2 + 0.14].map((px, i) => (
          <group key={`tp-${i}`} position={[px, 0.15, 0.12]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.26, doorH + 0.6, 0.28]} />
              <meshStandardMaterial color="#1F1311" roughness={0.62} />
            </mesh>
            <mesh material={inkOutlineMat}>
              <boxGeometry args={[0.26, doorH + 0.6, 0.28]} />
            </mesh>
          </group>
        ))}

        {/* Crimson Torii Kasagi top beam (GLSL Cel Shaded + Ink Hull) */}
        <group position={[0, doorH / 2 + 0.52, 0.18]}>
          <mesh castShadow material={crimsonCelMat}>
            <boxGeometry args={[doorW + 1.65, 0.24, 0.36]} />
          </mesh>
          <mesh material={inkOutlineMat}>
            <boxGeometry args={[doorW + 1.65, 0.24, 0.36]} />
          </mesh>
        </group>
        <mesh castShadow position={[0, doorH / 2 + 0.67, 0.2]}>
          <boxGeometry args={[doorW + 1.88, 0.09, 0.42]} />
          <meshStandardMaterial color="#120C0B" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, doorH / 2 + 0.12, 0.12]}>
          <boxGeometry args={[doorW + 0.88, 0.14, 0.22]} />
          <meshStandardMaterial color="#1F1311" roughness={0.65} />
          <Edges color="#D92D43" lineWidth={1.1} />
        </mesh>

        {/* 5. Flanking Glowing Japanese Shrine Lanterns (Andon) */}
        {[-doorW / 2 - 0.68, doorW / 2 + 0.68].map((lx, i) => (
          <group key={`lan-${i}`} position={[lx, -doorH / 2 + 0.38, 0.24]}>
            <mesh>
              <boxGeometry args={[0.24, 0.24, 0.36]} />
              <meshStandardMaterial color="#1A120F" roughness={0.7} />
              <Edges color="#090A0E" lineWidth={1.4} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[0.18, 0.18, 0.24]} />
              <meshStandardMaterial
                color="#FEF3C7"
                emissive="#F59E0B"
                emissiveIntensity={2.0}
                roughness={0.3}
              />
            </mesh>
            <pointLight color="#FBBF24" intensity={6.5} distance={4.5} position={[0, 0, 0.35]} />
          </group>
        ))}

        {/* 6. Radiant Portal Glow Beneath Door Opening */}
        {glowTexture && (
          <mesh ref={portalGlowRef} position={[0, 0, -0.65]}>
            <planeGeometry args={[doorW + 2.5, doorH + 2.5]} />
            <meshBasicMaterial
              map={glowTexture}
              transparent
              opacity={0.3}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
        <pointLight
          ref={portalLightRef}
          color="#FDE68A"
          intensity={24}
          distance={12}
          position={[0, 0, -1.2]}
        />

        {/* 7. Hinged Shoji Door Leaf */}
        <group ref={doorPivotRef} position={[-doorW / 2, 0, 0.02]}>
          <group position={[doorW / 2, 0, 0]}>
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[doorW - 0.14, doorH - 0.14]} />
              <meshStandardMaterial
                color="#FEF3C7"
                emissive="#FDE68A"
                emissiveIntensity={0.5}
                roughness={0.8}
                transparent
                opacity={0.9}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[-doorW / 2 + 0.06, 0, 0.02]}>
              <boxGeometry args={[0.12, doorH, 0.08]} />
              <meshStandardMaterial color="#1F1311" roughness={0.65} />
            </mesh>
            <mesh position={[doorW / 2 - 0.06, 0, 0.02]}>
              <boxGeometry args={[0.12, doorH, 0.08]} />
              <meshStandardMaterial color="#1F1311" roughness={0.65} />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.07, 0.02]}>
              <boxGeometry args={[doorW, 0.14, 0.08]} />
              <meshStandardMaterial color="#1F1311" roughness={0.65} />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.07, 0.02]}>
              <boxGeometry args={[doorW, 0.14, 0.08]} />
              <meshStandardMaterial color="#1F1311" roughness={0.65} />
            </mesh>

            {[-2, -1, 0, 1, 2].map((row) => (
              <mesh key={`h-${row}`} position={[0, row * 0.56, 0.025]}>
                <boxGeometry args={[doorW - 0.14, 0.035, 0.05]} />
                <meshStandardMaterial color="#2A1C19" roughness={0.7} />
              </mesh>
            ))}
            {[-1, 0, 1].map((col) => (
              <mesh key={`v-${col}`} position={[col * 0.56, 0, 0.025]}>
                <boxGeometry args={[0.035, doorH - 0.14, 0.05]} />
                <meshStandardMaterial color="#2A1C19" roughness={0.7} />
              </mesh>
            ))}

            {/* Crimson Hanko seal motif */}
            <mesh position={[doorW / 2 - 0.42, -doorH / 2 + 0.52, 0.04]} material={crimsonCelMat}>
              <planeGeometry args={[0.24, 0.24]} />
              <Edges color="#090A0E" lineWidth={1.5} />
            </mesh>

            {/* Turning Brass Latch Handle */}
            <group ref={handleRef} position={[doorW / 2 - 0.24, -0.05, 0.09]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.04, 16]} />
                <meshStandardMaterial
                  color="#E5B869"
                  emissive="#926319"
                  emissiveIntensity={0.35}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[-0.14, 0, 0.035]}>
                <boxGeometry args={[0.3, 0.055, 0.055]} />
                <meshStandardMaterial
                  color="#E5B869"
                  emissive="#926319"
                  emissiveIntensity={0.35}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

export default ShojiDoorModel;

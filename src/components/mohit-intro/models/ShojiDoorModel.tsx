"use client";

import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentProps, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Option A — 3D Japanese Shoji-Torii Doorway + 3D Stone Threshold Floor:
 * Oriented horizontally in the X-Z plane (rotated -90deg around X) so the descending
 * camera looks straight down onto the stone threshold, glowing lanterns, crimson
 * Torii lintel, turning brass handle, and hinged Shoji door swinging open inward (-Y).
 */
const ShojiDoorModel = (props: ComponentProps<"group">) => {
  const handleRef = useRef<THREE.Group>(null);
  const doorPivotRef = useRef<THREE.Group>(null);
  const portalGlowRef = useRef<THREE.Mesh>(null);
  const portalLightRef = useRef<THREE.PointLight>(null);

  const data = useScroll();

  const doorW = 2.4;
  const doorH = 3.6;

  // Procedural radial light texture for the portal glow beneath the door
  const glowTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
      g.addColorStop(0, "rgba(255, 247, 237, 1)");
      g.addColorStop(0.32, "rgba(253, 186, 116, 0.72)");
      g.addColorStop(0.62, "rgba(244, 114, 182, 0.28)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame(() => {
    // Same scroll beats as WindowModel: handle turns 0.40->0.50, door swings open 0.50->0.62
    const b = data.range(0.38, 0.12);
    const c = data.range(0.48, 0.14);

    if (handleRef.current) {
      handleRef.current.rotation.z = -0.5 * Math.PI * b;
    }
    if (doorPivotRef.current) {
      // Positive Y rotation in local (-90deg X) space swings the door inward (-Y world)
      doorPivotRef.current.rotation.y = 0.54 * Math.PI * c;
    }
    if (portalGlowRef.current) {
      const mat = portalGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + 0.75 * c;
    }
    if (portalLightRef.current) {
      portalLightRef.current.intensity = 18 + 52 * c;
    }
  });

  return (
    <group {...props}>
      {/* Rotate upright doorway -90deg around X so it faces +Y (up toward descending camera) */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {/* 1. 3D Stone & Moss Threshold Floor surrounding the doorway opening */}
        {/* Left & Right stone deck slabs */}
        <mesh receiveShadow position={[-doorW / 2 - 1.9, 0, -0.18]}>
          <boxGeometry args={[3.8, doorH + 3.6, 0.34]} />
          <meshStandardMaterial color="#1f2433" roughness={0.92} metalness={0.05} />
        </mesh>
        <mesh receiveShadow position={[doorW / 2 + 1.9, 0, -0.18]}>
          <boxGeometry args={[3.8, doorH + 3.6, 0.34]} />
          <meshStandardMaterial color="#1f2433" roughness={0.92} metalness={0.05} />
        </mesh>
        {/* Top & Bottom stone threshold slabs (forming a carved opening for the door) */}
        <mesh receiveShadow position={[0, doorH / 2 + 0.95, -0.18]}>
          <boxGeometry args={[doorW, 1.9, 0.34]} />
          <meshStandardMaterial color="#1a1f2c" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh receiveShadow position={[0, -doorH / 2 - 0.95, -0.18]}>
          <boxGeometry args={[doorW, 1.9, 0.34]} />
          <meshStandardMaterial color="#1a1f2c" roughness={0.9} metalness={0.05} />
        </mesh>

        {/* Raised stone step & moss-accented trim around the threshold */}
        <mesh receiveShadow position={[0, -doorH / 2 - 0.26, 0.04]}>
          <boxGeometry args={[doorW + 1.4, 0.42, 0.16]} />
          <meshStandardMaterial color="#2b3345" roughness={0.85} />
        </mesh>
        <mesh receiveShadow position={[-doorW / 2 - 0.42, -doorH / 2 - 0.5, 0.01]}>
          <boxGeometry args={[0.9, 0.55, 0.1]} />
          <meshStandardMaterial color="#263d33" roughness={0.95} />
        </mesh>
        <mesh receiveShadow position={[doorW / 2 + 0.42, -doorH / 2 - 0.5, 0.01]}>
          <boxGeometry args={[0.9, 0.55, 0.1]} />
          <meshStandardMaterial color="#263d33" roughness={0.95} />
        </mesh>

        {/* 2. Torii-Inspired Cedar & Crimson Lacquer Outer Frame */}
        <mesh castShadow receiveShadow position={[-doorW / 2 - 0.14, 0.15, 0.12]}>
          <boxGeometry args={[0.26, doorH + 0.6, 0.28]} />
          <meshStandardMaterial color="#241715" roughness={0.68} />
        </mesh>
        <mesh castShadow receiveShadow position={[doorW / 2 + 0.14, 0.15, 0.12]}>
          <boxGeometry args={[0.26, doorH + 0.6, 0.28]} />
          <meshStandardMaterial color="#241715" roughness={0.68} />
        </mesh>

        {/* Crimson Torii Kasagi top beam + dark cedar cap + Nuki tie beam */}
        <mesh castShadow position={[0, doorH / 2 + 0.52, 0.18]}>
          <boxGeometry args={[doorW + 1.6, 0.22, 0.36]} />
          <meshStandardMaterial
            color="#991b1b"
            emissive="#450a0a"
            emissiveIntensity={0.45}
            roughness={0.35}
            metalness={0.12}
          />
        </mesh>
        <mesh castShadow position={[0, doorH / 2 + 0.66, 0.2]}>
          <boxGeometry args={[doorW + 1.82, 0.09, 0.42]} />
          <meshStandardMaterial color="#181110" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, doorH / 2 + 0.12, 0.12]}>
          <boxGeometry args={[doorW + 0.85, 0.14, 0.22]} />
          <meshStandardMaterial color="#241715" roughness={0.68} />
        </mesh>

        {/* 3. Flanking Glowing Japanese Shrine Lanterns (Andon) on the Stone Floor */}
        <group position={[-doorW / 2 - 0.68, -doorH / 2 + 0.38, 0.24]}>
          <mesh>
            <boxGeometry args={[0.24, 0.24, 0.36]} />
            <meshStandardMaterial color="#1f1714" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.18, 0.18, 0.24]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={1.9}
              roughness={0.3}
            />
          </mesh>
          <pointLight color="#fbbf24" intensity={6} distance={4.5} position={[0, 0, 0.35]} />
        </group>

        <group position={[doorW / 2 + 0.68, -doorH / 2 + 0.38, 0.24]}>
          <mesh>
            <boxGeometry args={[0.24, 0.24, 0.36]} />
            <meshStandardMaterial color="#1f1714" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.18, 0.18, 0.24]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={1.9}
              roughness={0.3}
            />
          </mesh>
          <pointLight color="#fbbf24" intensity={6} distance={4.5} position={[0, 0, 0.35]} />
        </group>

        {/* 4. Radiant Sakura-Moonlight Portal Glow Behind the Door Opening */}
        {glowTexture && (
          <mesh ref={portalGlowRef} position={[0, 0, -0.65]}>
            <planeGeometry args={[doorW + 2.2, doorH + 2.2]} />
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
          color="#fde68a"
          intensity={22}
          distance={12}
          position={[0, 0, -1.2]}
        />

        {/* 5. Hinged Shoji Door Leaf (pivots from left jamb x = -doorW / 2) */}
        <group ref={doorPivotRef} position={[-doorW / 2, 0, 0.02]}>
          <group position={[doorW / 2, 0, 0]}>
            {/* Backlit translucent washi paper panel */}
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[doorW - 0.14, doorH - 0.14]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#fde68a"
                emissiveIntensity={0.48}
                roughness={0.8}
                transparent
                opacity={0.9}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Outer wooden stiles & rails */}
            <mesh position={[-doorW / 2 + 0.06, 0, 0.02]}>
              <boxGeometry args={[0.12, doorH, 0.08]} />
              <meshStandardMaterial color="#241715" roughness={0.65} />
            </mesh>
            <mesh position={[doorW / 2 - 0.06, 0, 0.02]}>
              <boxGeometry args={[0.12, doorH, 0.08]} />
              <meshStandardMaterial color="#241715" roughness={0.65} />
            </mesh>
            <mesh position={[0, doorH / 2 - 0.07, 0.02]}>
              <boxGeometry args={[doorW, 0.14, 0.08]} />
              <meshStandardMaterial color="#241715" roughness={0.65} />
            </mesh>
            <mesh position={[0, -doorH / 2 + 0.07, 0.02]}>
              <boxGeometry args={[doorW, 0.14, 0.08]} />
              <meshStandardMaterial color="#241715" roughness={0.65} />
            </mesh>

            {/* Delicate Kumiko lattice muntins */}
            {[-2, -1, 0, 1, 2].map((row) => (
              <mesh key={`h-${row}`} position={[0, row * 0.56, 0.025]}>
                <boxGeometry args={[doorW - 0.14, 0.035, 0.05]} />
                <meshStandardMaterial color="#2a1c19" roughness={0.7} />
              </mesh>
            ))}
            {[-1, 0, 1].map((col) => (
              <mesh key={`v-${col}`} position={[col * 0.56, 0, 0.025]}>
                <boxGeometry args={[0.035, doorH - 0.14, 0.05]} />
                <meshStandardMaterial color="#2a1c19" roughness={0.7} />
              </mesh>
            ))}

            {/* Crimson Hanko seal motif on lower corner */}
            <mesh position={[doorW / 2 - 0.42, -doorH / 2 + 0.52, 0.04]}>
              <planeGeometry args={[0.22, 0.22]} />
              <meshStandardMaterial
                color="#b91c1c"
                emissive="#7f1d1d"
                emissiveIntensity={0.6}
              />
            </mesh>

            {/* Turning Brass Latch Handle (animates 0.38 -> 0.50) */}
            <group ref={handleRef} position={[doorW / 2 - 0.24, -0.05, 0.09]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.04, 16]} />
                <meshStandardMaterial
                  color="#e5b869"
                  emissive="#926319"
                  emissiveIntensity={0.35}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[-0.14, 0, 0.035]}>
                <boxGeometry args={[0.3, 0.055, 0.055]} />
                <meshStandardMaterial
                  color="#e5b869"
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

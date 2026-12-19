"use client";

import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Deterministic pseudo-random helper so BufferGeometry creation stays pure in React 19
function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Drifting 3D night-sakura (yozakura) petals & spirit fireflies (hotaru)
 * floating gently through the clouds and swirling outward as the Shoji door opens.
 */
const SakuraCloudParticles = () => {
  const petalsRef = useRef<THREE.Points>(null);
  const firefliesRef = useRef<THREE.Points>(null);
  const data = useScroll();

  const petalTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.translate(32, 32);
      ctx.fillStyle = "rgba(251, 207, 232, 0.95)";
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(18, -6, 0, 22);
      ctx.quadraticCurveTo(-18, -6, 0, -22);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const glowTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(253, 230, 138, 1)");
      g.addColorStop(0.4, "rgba(251, 191, 36, 0.45)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const { petalGeo, petalVelocities } = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const vels: { vx: number; vy: number; vz: number }[] = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 6 + 1) - 0.5) * 18;
      positions[i * 3 + 1] = 2 - seededUnit(i * 6 + 2) * 38;
      positions[i * 3 + 2] = -6 + seededUnit(i * 6 + 3) * 18;
      vels.push({
        vx: (seededUnit(i * 6 + 4) - 0.5) * 0.014,
        vy: 0.008 + seededUnit(i * 6 + 5) * 0.018,
        vz: (seededUnit(i * 6 + 6) - 0.5) * 0.012,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { petalGeo: geo, petalVelocities: vels };
  }, []);

  const fireflyGeo = useMemo(() => {
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(1000 + i * 3 + 1) - 0.5) * 16;
      positions[i * 3 + 1] = -2 - seededUnit(1000 + i * 3 + 2) * 34;
      positions[i * 3 + 2] = -4 + seededUnit(1000 + i * 3 + 3) * 16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state) => {
    const doorOpen = data.range(0.48, 0.2);
    const speedBoost = 1 + doorOpen * 2.4;

    if (petalsRef.current) {
      const attr = petalGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < petalVelocities.length; i++) {
        const v = petalVelocities[i];
        let x = attr.getX(i) + v.vx * speedBoost;
        let y = attr.getY(i) + v.vy * speedBoost;
        const z = attr.getZ(i) + v.vz * speedBoost;
        if (y > 4) {
          y = -36;
          x = (seededUnit(i * 13 + state.clock.elapsedTime) - 0.5) * 16;
        }
        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;
    }

    if (firefliesRef.current) {
      const mat = firefliesRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.55 + 0.35 * Math.sin(state.clock.elapsedTime * 2.2);
    }
  });

  return (
    <group>
      <points ref={petalsRef} geometry={petalGeo}>
        <pointsMaterial
          size={0.42}
          map={petalTexture ?? undefined}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <points ref={firefliesRef} geometry={fireflyGeo}>
        <pointsMaterial
          size={0.38}
          map={glowTexture ?? undefined}
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

export default SakuraCloudParticles;

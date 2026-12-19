"use client";

import { useScroll, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * High-Res Anime Characters & 3D Shrine Ledges:
 * 1. Cloud Overlook: Large, crisp standing protagonist clearly framed below the large sky wording.
 * 2. Cloud Canyon Ledges: Large pointing & presenting anime characters beside 3D lantern & Torii gate.
 */
const AnimeWorldProps = () => {
  const { gl } = useThree();

  const textures = useTexture([
    "./assets/character/idle-standing-960.webp", // 765 x 1200
    "./assets/character/pointing-960.webp",      // 815 x 1200
    "./assets/character/presenting-960.webp",    // 876 x 1200
  ]);

  const [charIdleTex, charPointTex, charPresentTex] = textures;

  useEffect(() => {
    const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy());
    for (const tex of textures) {
      tex.anisotropy = maxAniso;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    }
  }, [gl, textures]);

  const data = useScroll();
  const overlookRef = useRef<THREE.Group>(null);
  const leftLedgeRef = useRef<THREE.Group>(null);
  const rightLedgeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const descent = data.range(0.05, 0.3);
    const canyon = data.range(0.24, 0.36);

    if (overlookRef.current) {
      overlookRef.current.position.y = -1.72 + Math.sin(t * 1.4) * 0.06 - descent * 2.0;
    }

    if (leftLedgeRef.current) {
      leftLedgeRef.current.position.x = -3.75 + canyon * 1.0;
      leftLedgeRef.current.position.y = -13.0 + Math.sin(t * 1.2) * 0.12;
    }

    if (rightLedgeRef.current) {
      rightLedgeRef.current.position.x = 3.75 - canyon * 1.0;
      rightLedgeRef.current.position.y = -17.0 + Math.cos(t * 1.1) * 0.12;
    }
  });

  return (
    <group>
      {/* 1. Opening Horizon Overlook: Large, sharp standing protagonist clearly below sky title */}
      <group ref={overlookRef} position={[0, -1.72, -0.3]}>
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[1.45, 0.9, 0.48, 8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[1.5, 1.45, 0.09, 8]} />
          <meshStandardMaterial color="#274237" roughness={0.95} />
        </mesh>
        <group position={[0.98, -0.04, 0.16]}>
          <mesh>
            <boxGeometry args={[0.16, 0.24, 0.16]} />
            <meshStandardMaterial color="#1f1714" roughness={0.7} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.11, 0.14, 0.11]} />
            <meshStandardMaterial color="#fef3c7" emissive="#f59e0b" emissiveIntensity={1.6} />
          </mesh>
        </group>

        <mesh position={[0, 1.22, 0.1]}>
          <planeGeometry args={[2.08, 3.26]} />
          <meshBasicMaterial map={charIdleTex} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* 2A. Left Cloud Ledge: 3D Stone Slab + Lantern + Large Pointing Protagonist */}
      <group
        ref={leftLedgeRef}
        position={[-3.75, -13.0, 4.7]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <mesh position={[-0.2, -1.75, -0.18]}>
          <boxGeometry args={[3.6, 0.42, 2.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.92} />
        </mesh>
        <mesh position={[-0.2, -1.51, -0.18]}>
          <boxGeometry args={[3.66, 0.09, 2.24]} />
          <meshStandardMaterial color="#274237" roughness={0.95} />
        </mesh>
        <group position={[1.25, -0.95, 0.2]}>
          <mesh>
            <boxGeometry args={[0.24, 0.4, 0.24]} />
            <meshStandardMaterial color="#1f1714" roughness={0.7} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.17, 0.22, 0.17]} />
            <meshStandardMaterial color="#fef3c7" emissive="#f59e0b" emissiveIntensity={1.8} />
          </mesh>
        </group>
        <mesh position={[-0.1, 0.35, 0.2]}>
          <planeGeometry args={[2.65, 3.9]} />
          <meshBasicMaterial map={charPointTex} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* 2B. Right Cloud Ledge: 3D Crimson Torii Gate + Stone Ledge + Large Presenting Protagonist */}
      <group
        ref={rightLedgeRef}
        position={[3.75, -17.0, 6.2]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <mesh position={[0.2, -1.75, -0.18]}>
          <boxGeometry args={[3.6, 0.42, 2.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.92} />
        </mesh>
        <mesh position={[0.2, -1.51, -0.18]}>
          <boxGeometry args={[3.66, 0.09, 2.24]} />
          <meshStandardMaterial color="#274237" roughness={0.95} />
        </mesh>
        <group position={[1.1, 0.15, -0.15]}>
          <mesh position={[-0.75, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 2.8, 12]} />
            <meshStandardMaterial color="#991b1b" emissive="#450a0a" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0.75, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 2.8, 12]} />
            <meshStandardMaterial color="#991b1b" emissive="#450a0a" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[2.3, 0.18, 0.24]} />
            <meshStandardMaterial color="#991b1b" emissive="#450a0a" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[2.48, 0.08, 0.28]} />
            <meshStandardMaterial color="#181110" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[1.85, 0.12, 0.16]} />
            <meshStandardMaterial color="#991b1b" />
          </mesh>
        </group>
        <mesh position={[-0.4, 0.35, 0.2]}>
          <planeGeometry args={[2.85, 3.9]} />
          <meshBasicMaterial map={charPresentTex} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

export default AnimeWorldProps;

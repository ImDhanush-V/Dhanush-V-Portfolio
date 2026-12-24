"use client";

import { Edges, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createVolumetricShaftMaterial } from "../../itom-anime/corridor/AnimeEntranceShaders";

function seeded(i: number): number {
  const x = Math.sin(i * 19.13 + 7.41) * 43758.5453;
  return x - Math.floor(x);
}

// 10 deep chiaroscuro tiers spanning 19 world units downward (pure Infinity Castle architecture)
const TIER_SPECS = [
  { y: -1.0, baseRot: 0, dir: 1, radius: 2.95 },
  { y: -2.9, baseRot: Math.PI / 7, dir: -1, radius: 3.15 },
  { y: -4.8, baseRot: Math.PI / 3.5, dir: 1, radius: 2.85 },
  { y: -6.7, baseRot: Math.PI / 5, dir: -1, radius: 3.25 },
  { y: -8.6, baseRot: Math.PI / 2.6, dir: 1, radius: 2.9 },
  { y: -10.5, baseRot: Math.PI / 8, dir: -1, radius: 3.2 },
  { y: -12.4, baseRot: Math.PI / 3, dir: 1, radius: 2.85 },
  { y: -14.3, baseRot: Math.PI / 6, dir: -1, radius: 3.1 },
  { y: -16.2, baseRot: Math.PI / 2.2, dir: 1, radius: 2.8 },
  { y: -18.1, baseRot: Math.PI / 4, dir: -1, radius: 3.05 },
];

const STAIR_STEPS = [0, 1, 2, 3, 4, 5];

/**
 * Pure Demon Slayer "Mugen-jo" Infinity Castle Abyss (Zero characters inside):
 * - High-contrast chiaroscuro lighting: deep void mahogany & charcoal shadows violently
 *   pierced by blood-amber shoji windows, crimson lacquer beams, and glowing lanterns.
 * - Non-Euclidean Escher-esque corridors: sliding fusuma doors opening/shutting mid-air,
 *   upright/sideways/inverted cedar staircases & bridges, and reflective Infinity Mirrors.
 */
const InfinityCastleCorridor = () => {
  const tierRefs = useRef<(THREE.Group | null)[]>([]);
  const doorLeftRefs = useRef<(THREE.Mesh | null)[]>([]);
  const doorRightRefs = useRef<(THREE.Mesh | null)[]>([]);
  const motesRef = useRef<THREE.Points>(null);

  const data = useScroll();

  const { mirrorSheenTex, shojiLatticeTex, tatamiTex, dustTex, dustGeo } = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        mirrorSheenTex: null,
        shojiLatticeTex: null,
        tatamiTex: null,
        dustTex: null,
        dustGeo: null,
      };
    }

    const mc = document.createElement("canvas");
    mc.width = 256;
    mc.height = 512;
    const mctx = mc.getContext("2d");
    if (mctx) {
      const base = mctx.createLinearGradient(0, 0, 256, 512);
      base.addColorStop(0, "#180b0e");
      base.addColorStop(0.45, "#07070c");
      base.addColorStop(0.75, "#1f0d14");
      base.addColorStop(1, "#050508");
      mctx.fillStyle = base;
      mctx.fillRect(0, 0, 256, 512);

      const s1 = mctx.createLinearGradient(0, 60, 256, 260);
      s1.addColorStop(0, "rgba(255,255,255,0)");
      s1.addColorStop(0.46, "rgba(253,186,116,0.38)");
      s1.addColorStop(0.54, "rgba(244,63,94,0.3)");
      s1.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = s1;
      mctx.beginPath();
      mctx.moveTo(0, 140);
      mctx.lineTo(256, 35);
      mctx.lineTo(256, 135);
      mctx.lineTo(0, 240);
      mctx.closePath();
      mctx.fill();

      const s2 = mctx.createLinearGradient(0, 290, 256, 430);
      s2.addColorStop(0, "rgba(255,255,255,0)");
      s2.addColorStop(0.5, "rgba(186,230,253,0.22)");
      s2.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = s2;
      mctx.beginPath();
      mctx.moveTo(0, 325);
      mctx.lineTo(256, 245);
      mctx.lineTo(256, 295);
      mctx.lineTo(0, 375);
      mctx.closePath();
      mctx.fill();
    }
    const mTex = new THREE.CanvasTexture(mc);
    mTex.colorSpace = THREE.SRGBColorSpace;
    mTex.needsUpdate = true;

    const sc = document.createElement("canvas");
    sc.width = 256;
    sc.height = 256;
    const sctx = sc.getContext("2d");
    if (sctx) {
      const paper = sctx.createRadialGradient(128, 128, 10, 128, 128, 165);
      paper.addColorStop(0, "#fef3c7");
      paper.addColorStop(0.42, "#f59e0b");
      paper.addColorStop(0.82, "#b45309");
      paper.addColorStop(1, "#450a0a");
      sctx.fillStyle = paper;
      sctx.fillRect(0, 0, 256, 256);

      sctx.strokeStyle = "#120907";
      sctx.lineWidth = 7;
      for (let x = 0; x <= 256; x += 64) {
        sctx.beginPath();
        sctx.moveTo(x, 0);
        sctx.lineTo(x, 256);
        sctx.stroke();
      }
      for (let y = 0; y <= 256; y += 32) {
        sctx.beginPath();
        sctx.moveTo(0, y);
        sctx.lineTo(256, y);
        sctx.stroke();
      }
      sctx.lineWidth = 20;
      sctx.strokeRect(0, 0, 256, 256);
    }
    const sTex = new THREE.CanvasTexture(sc);
    sTex.colorSpace = THREE.SRGBColorSpace;
    sTex.needsUpdate = true;

    const tc = document.createElement("canvas");
    tc.width = 256;
    tc.height = 128;
    const tctx = tc.getContext("2d");
    if (tctx) {
      tctx.fillStyle = "#3a241b";
      tctx.fillRect(0, 0, 256, 128);
      tctx.strokeStyle = "#120907";
      tctx.lineWidth = 10;
      tctx.strokeRect(0, 0, 128, 128);
      tctx.strokeRect(128, 0, 128, 128);
    }
    const tTex = new THREE.CanvasTexture(tc);
    tTex.colorSpace = THREE.SRGBColorSpace;
    tTex.needsUpdate = true;

    const dc = document.createElement("canvas");
    dc.width = 64;
    dc.height = 64;
    const dctx = dc.getContext("2d");
    if (dctx) {
      const g = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255, 247, 237, 1)");
      g.addColorStop(0.32, "rgba(251, 146, 60, 0.75)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      dctx.fillStyle = g;
      dctx.fillRect(0, 0, 64, 64);
    }
    const dTex = new THREE.CanvasTexture(dc);
    dTex.needsUpdate = true;

    const count = 200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = seeded(i * 3 + 1) * Math.PI * 2;
      const r = 1.0 + seeded(i * 3 + 2) * 2.6;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = -seeded(i * 3 + 3) * 19.5;
      pos[i * 3 + 2] = Math.sin(angle) * r;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

    return {
      mirrorSheenTex: mTex,
      shojiLatticeTex: sTex,
      tatamiTex: tTex,
      dustTex: dTex,
      dustGeo: dGeo,
    };
  }, []);

  const abyssShaftMat = useMemo(
    () => createVolumetricShaftMaterial({ color: "#FDBA74", opacity: 0.16, additive: true }),
    []
  );
  useEffect(() => () => abyssShaftMat.dispose(), [abyssShaftMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const shift = data.range(0.48, 0.48);
    abyssShaftMat.uniforms.uTime.value = t;
    abyssShaftMat.uniforms.uOpacity.value = 0.1 + shift * 0.22;

    tierRefs.current.forEach((tier, idx) => {
      if (!tier) return;
      const spec = TIER_SPECS[idx];
      tier.rotation.y = spec.baseRot + spec.dir * shift * 1.3 + spec.dir * t * 0.035;
      tier.position.y = spec.y + Math.sin(shift * Math.PI * 2.4 + idx) * 0.42;
    });

    doorLeftRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const slide = Math.max(0, Math.sin(shift * Math.PI * 3 + idx * 0.9)) * 0.42;
      mesh.position.x = -0.38 - slide;
    });
    doorRightRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const slide = Math.max(0, Math.sin(shift * Math.PI * 3 + idx * 0.9)) * 0.42;
      mesh.position.x = 0.38 + slide;
    });

    if (motesRef.current) {
      motesRef.current.rotation.y = t * 0.07 + shift * 0.9;
    }
  });

  return (
    <group position={[0, -25.4, 5.69]}>
      <pointLight color="#ea580c" intensity={48} distance={16} position={[0, -3.0, 0]} />
      <pointLight color="#dc2626" intensity={34} distance={16} position={[0, -8.5, 0]} />
      <pointLight color="#f59e0b" intensity={46} distance={16} position={[0, -14.5, 0]} />
      <pointLight color="#fde68a" intensity={42} distance={16} position={[0, -19.0, 0]} />

      {/* Central Volumetric GLSL Light Core piercing vertically through the Infinity Castle */}
      <mesh position={[0, -9.8, 0]} material={abyssShaftMat}>
        <planeGeometry args={[2.1, 20.5]} />
      </mesh>
      <mesh position={[0, -9.8, 0]} rotation={[0, Math.PI / 2, 0]} material={abyssShaftMat}>
        <planeGeometry args={[2.1, 20.5]} />
      </mesh>

      {TIER_SPECS.map((tier, tierIdx) => (
        <group
          key={tierIdx}
          ref={(el) => {
            tierRefs.current[tierIdx] = el;
          }}
          position={[0, tier.y, 0]}
        >
          {[0, 1, 2, 3].map((pIdx) => {
            const pa = pIdx * (Math.PI * 0.5) + Math.PI * 0.125;
            return (
              <mesh
                key={`pillar-${pIdx}`}
                position={[
                  Math.sin(pa) * (tier.radius + 0.3),
                  0,
                  Math.cos(pa) * (tier.radius + 0.3),
                ]}
              >
                <boxGeometry args={[0.18, 2.4, 0.18]} />
                <meshStandardMaterial color="#1a0d0a" roughness={0.75} />
              </mesh>
            );
          })}

          {[0, 1, 2, 3].map((mIdx) => {
            const angle = mIdx * (Math.PI * 0.5);
            const mx = Math.sin(angle) * tier.radius;
            const mz = Math.cos(angle) * tier.radius;
            const accent = mIdx % 2 === 0 ? "#fdba74" : "#fda4af";
            return (
              <group
                key={`mirror-${mIdx}`}
                position={[mx, 0, mz]}
                rotation={[0, angle + Math.PI, 0]}
              >
                <group rotation={[mIdx % 2 === 0 ? 0.15 : -0.11, 0, 0]}>
                  <mesh position={[0, 0, -0.05]}>
                    <boxGeometry args={[1.68, 2.1, 0.08]} />
                    <meshStandardMaterial color="#140b09" roughness={0.55} />
                    <Edges color={accent} lineWidth={1.3} />
                  </mesh>
                  <mesh position={[0, 0, 0.01]}>
                    <planeGeometry args={[1.5, 1.92]} />
                    <meshStandardMaterial
                      map={mirrorSheenTex ?? undefined}
                      color={accent}
                      metalness={0.9}
                      roughness={0.12}
                      emissive={accent}
                      emissiveIntensity={0.2}
                    />
                  </mesh>
                </group>
              </group>
            );
          })}

          {[0, 1, 2, 3].map((bIdx) => {
            const angle = bIdx * (Math.PI * 0.5) + Math.PI * 0.25;
            const r = tier.radius + 0.18;
            const bx = Math.sin(angle) * r;
            const bz = Math.cos(angle) * r;
            const inverted = (tierIdx + bIdx) % 2 === 1;
            const sideways = (tierIdx + bIdx) % 3 === 0;
            const flatIdx = tierIdx * 4 + bIdx;

            return (
              <group
                key={`chamber-${bIdx}`}
                position={[bx, inverted ? 0.24 : -0.24, bz]}
                rotation={[
                  0,
                  angle + Math.PI,
                  inverted ? Math.PI : sideways ? Math.PI * 0.5 : 0,
                ]}
              >
                <mesh position={[0, 0.15, -0.06]}>
                  <planeGeometry args={[1.6, 1.5]} />
                  <meshStandardMaterial
                    color="#450a0a"
                    emissive="#ea580c"
                    emissiveIntensity={0.55}
                    roughness={0.65}
                  />
                </mesh>

                <mesh
                  ref={(el) => {
                    doorLeftRefs.current[flatIdx] = el;
                  }}
                  position={[-0.38, 0.15, 0.01]}
                >
                  <planeGeometry args={[0.76, 1.44]} />
                  <meshStandardMaterial
                    map={shojiLatticeTex ?? undefined}
                    emissive="#f59e0b"
                    emissiveMap={shojiLatticeTex ?? undefined}
                    emissiveIntensity={0.85}
                    roughness={0.6}
                  />
                </mesh>
                <mesh
                  ref={(el) => {
                    doorRightRefs.current[flatIdx] = el;
                  }}
                  position={[0.38, 0.15, 0.02]}
                >
                  <planeGeometry args={[0.76, 1.44]} />
                  <meshStandardMaterial
                    map={shojiLatticeTex ?? undefined}
                    emissive="#f59e0b"
                    emissiveMap={shojiLatticeTex ?? undefined}
                    emissiveIntensity={0.85}
                    roughness={0.6}
                  />
                </mesh>

                <mesh position={[0, -0.58, 0.36]}>
                  <boxGeometry args={[1.72, 0.1, 0.78]} />
                  <meshStandardMaterial map={tatamiTex ?? undefined} roughness={0.85} />
                </mesh>
                <mesh position={[0, -0.35, 0.72]}>
                  <boxGeometry args={[1.72, 0.06, 0.06]} />
                  <meshStandardMaterial
                    color="#7f1d1d"
                    emissive="#450a0a"
                    emissiveIntensity={0.5}
                  />
                </mesh>

                {bIdx % 2 === 0 && (
                  <group position={[-0.45, -0.54, 0.78]} rotation={[0.45, 0.32, 0]}>
                    {STAIR_STEPS.map((step) => (
                      <mesh key={step} position={[0, step * 0.14, step * 0.16]}>
                        <boxGeometry args={[0.6, 0.07, 0.18]} />
                        <meshStandardMaterial color="#24130e" roughness={0.72} />
                      </mesh>
                    ))}
                    <mesh position={[0.3, 0.42, 0.44]} rotation={[-0.72, 0, 0]}>
                      <boxGeometry args={[0.04, 1.18, 0.04]} />
                      <meshStandardMaterial color="#7f1d1d" />
                    </mesh>
                  </group>
                )}

                <mesh position={[0.64, -0.14, 0.52]}>
                  <cylinderGeometry args={[0.085, 0.085, 0.24, 10]} />
                  <meshStandardMaterial
                    color="#fef3c7"
                    emissive="#f59e0b"
                    emissiveIntensity={2.2}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {dustGeo && dustTex && (
        <points ref={motesRef} geometry={dustGeo}>
          <pointsMaterial
            size={0.22}
            map={dustTex}
            color="#fdba74"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
};

export default InfinityCastleCorridor;

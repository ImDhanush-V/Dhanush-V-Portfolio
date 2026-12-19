"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ProjectItem } from "@/src/data/types";

const BEND_VERTEX = /* glsl */ `
  uniform float uBend;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.x * 3.14159265);
    float curve = cos((uv.x - 0.5) * 3.14159265);
    // Subtle curved sheet bend during transition flight + gentle pointer pitch
    pos.z += wave * uBend * 0.55;
    pos.y += (curve - 0.72) * uBend * 0.24;
    pos.z += sin(uv.y * 3.14159265) * uHover * 0.06;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const BEND_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uGray;
  uniform float uAlpha;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(luma);
    vec3 col = mix(tex.rgb, mono, clamp(uGray, 0.0, 1.0));
    gl_FragColor = vec4(col, tex.a * uAlpha);
  }
`;

function power2InOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

interface CardSlotPose {
  x: number;
  y: number;
  z: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  bend: number;
  alpha: number;
  gray: number;
}

function BendingProjectPlane({
  project,
  index,
  total,
  progressRef,
  reducedMotion,
  isMobile,
}: {
  project: ProjectItem;
  index: number;
  total: number;
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const { viewport } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const tex = useTexture(project.previewImage);

  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: tex },
          uBend: { value: 0 },
          uHover: { value: 0 },
          uGray: { value: 0 },
          uAlpha: { value: 1 },
        },
        vertexShader: BEND_VERTEX,
        fragmentShader: BEND_FRAGMENT,
      }),
    [tex]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  const cardW = isMobile ? Math.min(viewport.width * 0.82, 4.2) : Math.min(viewport.width * 0.31, 4.3);
  const cardH = cardW * 0.62;

  useFrame(() => {
    if (!meshRef.current) return;
    const rawP = ((progressRef.current % total) + total) % total;
    const currIdx = Math.floor(rawP);
    const localT = rawP - currIdx;
    const easedT = power2InOut(localT);

    // Coordinates tuned directly to top-left stack, center hero, bottom-right stack
    const halfW = viewport.width * 0.5;
    const halfH = viewport.height * 0.5;
    const tlX = -halfW * 0.44;
    const tlY = halfH * 0.68;
    const brX = halfW * 0.66;
    const brY = -halfH * 0.58;

    const currPos: CardSlotPose = {
      x: 0,
      y: halfH * 0.05,
      z: 0.25,
      scale: 1,
      rx: 0,
      ry: 0,
      rz: 0,
      bend: 0,
      alpha: 1,
      gray: 0,
    };

    const tlPos = (depth: number): CardSlotPose => ({
      x: tlX + depth * 0.14,
      y: tlY - depth * 0.08,
      z: -0.6 - depth * 0.25,
      scale: 0.34 - depth * 0.02,
      rx: 0.12,
      ry: 0.24,
      rz: -0.14 + depth * 0.06,
      bend: 0,
      alpha: isMobile ? 0 : depth > 2 ? 0 : 0.96,
      gray: 0,
    });

    const brPos = (depth: number): CardSlotPose => ({
      x: brX + depth * 0.16,
      y: brY - depth * 0.08,
      z: -0.5 - depth * 0.25,
      scale: 0.36 - depth * 0.02,
      rx: -0.12,
      ry: -0.22,
      rz: -0.06 + depth * 0.06,
      bend: 0,
      alpha: isMobile ? 0 : depth > 2 ? 0 : 0.98,
      gray: 0,
    });

    const relOffset = (index - currIdx + total) % total;
    let pose: CardSlotPose;

    if (relOffset === 0) {
      // Outgoing active card: Center -> Top-Left Stack with curved bend peak at mid-transition
      const dest = tlPos(0);
      if (reducedMotion || isMobile) {
        pose = {
          ...currPos,
          alpha: 1 - easedT,
          scale: THREE.MathUtils.lerp(1, 0.94, easedT),
        };
      } else {
        const bendPeak = Math.sin(localT * Math.PI) * 0.58;
        pose = {
          x: THREE.MathUtils.lerp(currPos.x, dest.x, easedT),
          y: THREE.MathUtils.lerp(currPos.y, dest.y, easedT) + Math.sin(localT * Math.PI) * 0.38,
          z: THREE.MathUtils.lerp(currPos.z, dest.z, easedT) + Math.sin(localT * Math.PI) * 0.35,
          scale: THREE.MathUtils.lerp(currPos.scale, dest.scale, easedT),
          rx: THREE.MathUtils.lerp(0, dest.rx, easedT),
          ry: THREE.MathUtils.lerp(0, dest.ry, easedT),
          rz: THREE.MathUtils.lerp(0, dest.rz, easedT),
          bend: bendPeak,
          alpha: 1,
          gray: THREE.MathUtils.lerp(currPos.gray, dest.gray, easedT),
        };
      }
    } else if (relOffset === 1) {
      // Incoming card: Bottom-Right Stack -> Center with curved bend
      const src = brPos(0);
      if (reducedMotion || isMobile) {
        pose = {
          ...currPos,
          alpha: easedT,
          scale: THREE.MathUtils.lerp(0.95, 1, easedT),
        };
      } else {
        const bendPeak = Math.sin(localT * Math.PI) * 0.62;
        pose = {
          x: THREE.MathUtils.lerp(src.x, currPos.x, easedT),
          y: THREE.MathUtils.lerp(src.y, currPos.y, easedT) + Math.sin(localT * Math.PI) * 0.34,
          z: THREE.MathUtils.lerp(src.z, currPos.z, easedT) + Math.sin(localT * Math.PI) * 0.4,
          scale: THREE.MathUtils.lerp(src.scale, currPos.scale, easedT),
          rx: THREE.MathUtils.lerp(src.rx, 0, easedT),
          ry: THREE.MathUtils.lerp(src.ry, 0, easedT),
          rz: THREE.MathUtils.lerp(src.rz, 0, easedT),
          bend: -bendPeak,
          alpha: 1,
          gray: THREE.MathUtils.lerp(src.gray, currPos.gray, easedT),
        };
      }
    } else if (relOffset >= 2 && relOffset <= 3) {
      // Upcoming queue shifting up inside bottom-right stack
      const depth = relOffset - 1;
      const from = brPos(depth);
      const to = brPos(depth - 1);
      pose = {
        x: THREE.MathUtils.lerp(from.x, to.x, easedT),
        y: THREE.MathUtils.lerp(from.y, to.y, easedT),
        z: THREE.MathUtils.lerp(from.z, to.z, easedT),
        scale: THREE.MathUtils.lerp(from.scale, to.scale, easedT),
        rx: to.rx,
        ry: to.ry,
        rz: THREE.MathUtils.lerp(from.rz, to.rz, easedT),
        bend: 0,
        alpha: THREE.MathUtils.lerp(from.alpha, to.alpha, easedT),
        gray: to.gray,
      };
    } else {
      // Already seen queue shifting deeper inside top-left stack
      const backDepth = total - relOffset;
      const from = tlPos(Math.max(0, backDepth - 1));
      const to = tlPos(backDepth);
      pose = {
        x: THREE.MathUtils.lerp(from.x, to.x, easedT),
        y: THREE.MathUtils.lerp(from.y, to.y, easedT),
        z: THREE.MathUtils.lerp(from.z, to.z, easedT),
        scale: THREE.MathUtils.lerp(from.scale, to.scale, easedT),
        rx: to.rx,
        ry: to.ry,
        rz: THREE.MathUtils.lerp(from.rz, to.rz, easedT),
        bend: 0,
        alpha: THREE.MathUtils.lerp(from.alpha, to.alpha, easedT),
        gray: to.gray,
      };
    }

    meshRef.current.position.set(pose.x, pose.y, pose.z);
    meshRef.current.scale.set(cardW * pose.scale, cardH * pose.scale, 1);
    meshRef.current.rotation.set(pose.rx, pose.ry, pose.rz);
    mat.uniforms.uBend.value = pose.bend;
    mat.uniforms.uAlpha.value = pose.alpha;
    mat.uniforms.uGray.value = pose.gray;
  });

  return (
    <mesh ref={meshRef} material={mat}>
      <planeGeometry args={[1, 1, 24, 16]} />
    </mesh>
  );
}

export default function WorkBendCanvas({
  projects,
  progressRef,
  reducedMotion,
  isMobile,
}: {
  projects: ProjectItem[];
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.6], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      className="pointer-events-none h-full w-full"
    >
      {projects.map((p, idx) => (
        <BendingProjectPlane
          key={p.id}
          project={p}
          index={idx}
          total={projects.length}
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      ))}
    </Canvas>
  );
}

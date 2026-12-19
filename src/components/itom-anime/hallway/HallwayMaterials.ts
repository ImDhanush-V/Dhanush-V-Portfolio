import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Monochrome Silver-White Architectural Light Shaft ShaderMaterial:
 * Clean light beams streaming diagonally from tall windows (B&W monochrome gallery light).
 */
export function createLightShaftMaterial(intensity = 0.16): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColorTop: { value: new THREE.Color("#FFFFFF") },
      uColorBottom: { value: new THREE.Color("#D4D4D8") },
      uIntensity: { value: intensity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorTop;
      uniform vec3 uColorBottom;
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        float fadeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
        float fadeX = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
        float drift = 0.94 + 0.06 * sin(uTime * 0.7 + vUv.x * 8.0);
        vec3 col = mix(uColorBottom, uColorTop, vUv.y);
        gl_FragColor = vec4(col, fadeX * fadeY * uIntensity * drift);
      }
    `,
  });
}

/**
 * Vertex-shader floating atmospheric silver-white dust motes in the B&W hallway
 * (200 desktop / 60 mobile).
 */
export function useHallwayEmbersResources(count: number) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);

    let s = 2026;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = -3.4 + rand() * 6.8;
      positions[i * 3 + 1] = -1.6 + rand() * 3.5;
      positions[i * 3 + 2] = 10 - rand() * 44;
      seeds[i * 3 + 0] = rand() * Math.PI * 2;
      seeds[i * 3 + 1] = 0.35 + rand() * 0.75;
      seeds[i * 3 + 2] = rand() > 0.5 ? 1.0 : 0.0;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
    return geo;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPrimary: { value: new THREE.Color("#F4F4F5") },
          uSecondary: { value: new THREE.Color("#A1A1AA") },
          uPixelRatio: { value: 1.5 },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aSeed;
          uniform float uTime;
          uniform float uPixelRatio;
          varying float vType;
          varying float vAlpha;

          void main() {
            vType = aSeed.z;
            vec3 pos = position;
            float t = uTime * aSeed.y + aSeed.x;
            pos.x = mod(pos.x + 3.4 + t * 0.16, 6.8) - 3.4;
            pos.y = mod(pos.y + 1.6 - t * 0.1, 3.5) - 1.6 + sin(t * 1.2) * 0.08;
            pos.z += cos(t * 0.6) * 0.14;

            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            float baseSize = mix(8.0, 14.0, aSeed.z);
            gl_PointSize = baseSize * uPixelRatio / max(1.2, -mvPos.z);
            vAlpha = 0.3 + 0.32 * sin(t * 1.2);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uPrimary;
          uniform vec3 uSecondary;
          varying float vType;
          varying float vAlpha;

          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float soft = smoothstep(0.5, 0.1, d);
            vec3 col = mix(uSecondary, uPrimary, vType);
            gl_FragColor = vec4(col, soft * clamp(vAlpha, 0.15, 0.72));
          }
        `,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return { geometry, material };
}

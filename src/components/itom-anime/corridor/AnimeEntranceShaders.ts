import * as THREE from "three";

/**
 * Shared Lightweight Custom GLSL Shaders for Both Entrances:
 * 1. Opening Shoji Hall (`ShojiDoorModel` & `InfinityCastleCorridor`)
 * 2. Walkable Hallway Torii Entrance (`EntranceSanctuary`)
 *
 * Zero external GLBs, zero extra packages, single-pass 60 FPS GPU rendering.
 */

/**
 * Procedural Manga Halftone + Crosshatch + Cel-Step Material:
 * Shifts cleanly between paper/base highlight, halftone screentone midtones,
 * and diagonal ink crosshatching shadows driven by a dynamic light direction.
 */
export function createMangaCelMaterial({
  baseColor = "#FAF8F4",
  shadowColor = "#C9C4BA",
  inkColor = "#0D0E12",
  rimColor = "#D92D43",
  dotScale = 34.0,
  hatchScale = 48.0,
  rimStrength = 0.25,
  lightDir = new THREE.Vector3(-0.45, 0.72, 0.55),
}: {
  baseColor?: string;
  shadowColor?: string;
  inkColor?: string;
  rimColor?: string;
  dotScale?: number;
  hatchScale?: number;
  rimStrength?: number;
  lightDir?: THREE.Vector3;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseColor) },
      uShadowColor: { value: new THREE.Color(shadowColor) },
      uInkColor: { value: new THREE.Color(inkColor) },
      uRimColor: { value: new THREE.Color(rimColor) },
      uDotScale: { value: dotScale },
      uHatchScale: { value: hatchScale },
      uRimStrength: { value: rimStrength },
      uLightDir: { value: lightDir.clone().normalize() },
      uHover: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uShadowColor;
      uniform vec3 uInkColor;
      uniform vec3 uRimColor;
      uniform float uDotScale;
      uniform float uHatchScale;
      uniform float uRimStrength;
      uniform vec3 uLightDir;
      uniform float uHover;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;

      float halftone(vec2 uv, float scale, float ndl) {
        vec2 st = fract(uv * scale) - 0.5;
        float dist = length(st);
        float radius = clamp((0.72 - ndl) * 0.58, 0.0, 0.42);
        return smoothstep(radius - 0.04, radius + 0.04, dist);
      }

      float crosshatch(vec2 uv, float scale) {
        float l1 = abs(sin((uv.x + uv.y) * scale));
        float l2 = abs(sin((uv.x - uv.y) * scale));
        return min(smoothstep(0.0, 0.14, l1), smoothstep(0.0, 0.14, l2));
      }

      void main() {
        vec3 n = normalize(vNormal);
        vec3 l = normalize(uLightDir);
        vec3 v = normalize(vViewPos);
        float ndl = dot(n, l) * 0.5 + 0.5;

        // 3-tone anime cel step
        vec3 col = uBaseColor;
        if (ndl < 0.62) {
          float ht = halftone(vUv, uDotScale, ndl);
          col = mix(uShadowColor, uBaseColor, mix(0.28, 1.0, ht));
        }
        if (ndl < 0.34) {
          float ch = crosshatch(vUv, uHatchScale);
          col = mix(uInkColor, col, mix(0.32, 1.0, ch));
        }

        // Sharp view-dependent rim edge accent (warms crimson on hover)
        float rim = 1.0 - max(dot(n, v), 0.0);
        float rimMask = smoothstep(0.62, 0.88, rim);
        col = mix(col, uRimColor, rimMask * (uRimStrength + uHover * 0.45));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Inverted-Hull Anime Ink Outline Material (`THREE.BackSide`):
 * Pushes vertices slightly along normals for crisp hand-inked contours without post-processing cost.
 */
export function createInkOutlineMaterial({
  color = "#0D0E12",
  thickness = 0.025,
}: {
  color?: string;
  thickness?: number;
} = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uThickness: { value: thickness },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });
}

/**
 * Animated Dimensional Ink-Rift Portal Ring Shader:
 * Swirling crimson & sumi-ink brush ring rendered transparently around the doorway opening
 * (leaves the center 100% clear so the WELCOME corridor / Abyss shines right through!).
 */
export function createInkRiftMaterial({
  accentColor = "#D92D43",
  inkColor = "#0D0E12",
  secondaryColor = "#F59E0B",
}: {
  accentColor?: string;
  inkColor?: string;
  secondaryColor?: string;
} = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.4 },
      uAccent: { value: new THREE.Color(accentColor) },
      uInk: { value: new THREE.Color(inkColor) },
      uSecondary: { value: new THREE.Color(secondaryColor) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uAccent;
      uniform vec3 uInk;
      uniform vec3 uSecondary;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);

        // Organic swirling brush streaks orbiting at radius ~0.68..0.92
        float swirl = sin(ang * 5.0 - uTime * (1.2 + uIntensity * 2.0) + r * 7.0) * 0.5 + 0.5;
        float grit = noise(vec2(ang * 3.0 + uTime * 0.3, r * 9.0 - uTime * 0.7));
        float warpR = r + (grit - 0.5) * 0.095 + (swirl - 0.5) * 0.04;

        // Crisp hollow ring mask (clear center!)
        float outer = 1.0 - smoothstep(0.84, 0.99, warpR);
        float inner = smoothstep(0.56, 0.68, warpR);
        float ring = outer * inner;

        // Secondary sharp ink arc slashes
        float slash = smoothstep(0.72, 0.92, sin(ang * 3.0 + uTime * 1.4 + r * 4.0) * 0.5 + 0.5);
        float alpha = clamp(ring * (0.48 + 0.52 * grit) + ring * slash * 0.35 * uIntensity, 0.0, 1.0);
        alpha *= (0.42 + 0.58 * uIntensity);

        vec3 col = mix(uInk, uAccent, smoothstep(0.28, 0.78, swirl + uIntensity * 0.35));
        col = mix(col, uSecondary, slash * uIntensity * 0.45);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Additive Volumetric God-Ray Light Shaft Shader:
 * Soft vertical + radial edge falloff with subtle animated dust drift.
 */
export function createVolumetricShaftMaterial({
  color = "#FFD7BA",
  opacity = 0.24,
  additive = true,
}: {
  color?: string;
  opacity?: number;
  additive?: boolean;
} = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float sideFade = sin(vUv.x * 3.14159265);
        sideFade = pow(max(sideFade, 0.0), 1.8);
        float vertFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float shimmer = 0.78 + 0.22 * sin(vUv.x * 16.0 - uTime * 0.8 + vUv.y * 5.0);
        float alpha = sideFade * vertFade * shimmer * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/**
 * Moving Sumi-Ink Cloud Sea Shader (Floor Plane Beneath Floating Shrine Steps):
 * Creates gentle scrolling stylized manga ink billows without any raster texture download.
 */
export function createSumiCloudFloorMaterial({
  paperColor = "#FAF8F4",
  inkColor = "#DFDBD0",
  accentColor = "#D92D43",
}: {
  paperColor?: string;
  inkColor?: string;
  accentColor?: string;
} = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPaper: { value: new THREE.Color(paperColor) },
      uInk: { value: new THREE.Color(inkColor) },
      uAccent: { value: new THREE.Color(accentColor) },
      uHover: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uPaper;
      uniform vec3 uInk;
      uniform vec3 uAccent;
      uniform float uHover;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = vUv * 5.0;
        float n1 = noise(p + vec2(uTime * 0.14, -uTime * 0.22));
        float n2 = noise(p * 2.1 - vec2(uTime * 0.09, uTime * 0.16));
        float cloud = n1 * 0.65 + n2 * 0.35;

        // Stepped sumi-ink contour bands
        float band1 = smoothstep(0.38, 0.42, cloud);
        float band2 = smoothstep(0.64, 0.68, cloud);
        vec3 col = mix(uInk, uPaper, band1);
        col = mix(col, uPaper * 0.94, band2 * 0.4);

        // Subtle crimson contour line ripples when hovered
        float contour = abs(cloud - 0.52);
        float line = 1.0 - smoothstep(0.0, 0.018, contour);
        col = mix(col, uAccent, line * (0.08 + uHover * 0.34));

        // Distance fade toward outer edges
        float dist = length(vUv - 0.5) * 1.45;
        col = mix(col, uPaper, smoothstep(0.55, 1.0, dist));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

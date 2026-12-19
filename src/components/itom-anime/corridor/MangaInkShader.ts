import * as THREE from "three";

/**
 * Single-pass GLSL Manga Ink ShaderMaterial:
 * - uProgress = 0.0: Pure Black & White Manga aesthetic (crisp Sumi Ink shadows, clean #F7F6F2 paper whites, subtle halftone screen-tone dots in midtones).
 * - uProgress = 1.0: Sweeps diagonally with an ink-brush border into full saturated anime color.
 * - Zero multi-pass FBO cost so corridor scrolling locks smoothly at 60+ fps.
 */
export function createMangaRevealMaterial({
  map,
  accent = "#E63946",
  transparent = false,
  alphaTest = 0.0,
}: {
  map: THREE.Texture;
  accent?: string;
  transparent?: boolean;
  alphaTest?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent,
    alphaTest,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(accent) },
      uAlphaCut: { value: transparent ? 0.12 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uProgress;
      uniform float uTime;
      uniform vec3 uAccent;
      uniform float uAlphaCut;
      varying vec2 vUv;

      // Organic ITOM brush-stroke value noise
      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 4.1414))) * 43758.5453);
      }
      float brushNoise(vec2 p) {
        vec2 ip = floor(p);
        vec2 u = fract(p);
        u = u * u * (3.0 - 2.0 * u);
        return mix(
          mix(hash21(ip), hash21(ip + vec2(1.0, 0.0)), u.x),
          mix(hash21(ip + vec2(0.0, 1.0)), hash21(ip + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < uAlphaCut) discard;

        // Crisp high-contrast B&W Manga ink + halftone screen-tone
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        float lifted = clamp(lum * 1.15 + 0.05, 0.0, 1.0);
        float ink = smoothstep(0.14, 0.84, lifted);
        float tone = sin(vUv.x * 165.0) * sin(vUv.y * 225.0);
        float halftone = smoothstep(-0.22, 0.45, ink + tone * 0.075);
        vec3 bwColor = mix(vec3(0.065, 0.07, 0.09), vec3(0.968, 0.962, 0.942), mix(ink, halftone, 0.3));

        // ITOM organic ink-brush erosion bottom-to-top with multi-octave bristle grain
        float n = brushNoise(vec2(vUv.x * 10.0, vUv.y * 5.0)) * 0.65
                + brushNoise(vec2(vUv.x * 26.0, vUv.y * 14.0)) * 0.35;
        float sweepPos = mix(vUv.y * 0.72 + vUv.x * 0.28, n, 0.28);
        float threshold = uProgress * 1.32 - 0.14;
        float mask = smoothstep(sweepPos - 0.06, sweepPos + 0.06, threshold);
        float rim = smoothstep(sweepPos - 0.11, sweepPos, threshold) * (1.0 - smoothstep(sweepPos, sweepPos + 0.11, threshold));

        vec3 vivid = clamp(tex.rgb * 1.15 + 0.03, 0.0, 1.0);
        vec3 finalRgb = mix(bwColor, vivid, mask) + uAccent * rim * 0.58;
        gl_FragColor = vec4(finalRgb, tex.a);
      }
    `,
  });
}

/**
 * Pure Monochrome Manga Architectural ShaderMaterial (for ITOM-style floor planks & paper walls):
 * Converts warm wood/wall paintings into clean B&W sketchbook paper whites (#F5F4EF) and soft ink grain (#C8C5BD / #8C8A84)
 * so the corridor sits in true visual-manga B&W and colored doors/characters pop dramatically.
 */
export function createMonoArchMaterial({
  map,
  darkHex = "#A8A59D",
  lightHex = "#F5F4EF",
  repeatX = 1,
  repeatY = 1,
  offsetY = 0,
  mirrorX = false,
}: {
  map: THREE.Texture;
  darkHex?: string;
  lightHex?: string;
  repeatX?: number;
  repeatY?: number;
  offsetY?: number;
  mirrorX?: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.FrontSide,
    uniforms: {
      uMap: { value: map },
      uDark: { value: new THREE.Color(darkHex) },
      uLight: { value: new THREE.Color(lightHex) },
      uRepeat: { value: new THREE.Vector2(repeatX, repeatY) },
      uOffset: { value: new THREE.Vector2(0, offsetY) },
      uMirrorX: { value: mirrorX ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uDark;
      uniform vec3 uLight;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform float uMirrorX;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        if (uMirrorX > 0.5) uv.x = 1.0 - uv.x;
        vec2 sampleUv = fract(uv * uRepeat + uOffset);
        vec3 tex = texture2D(uMap, sampleUv).rgb;
        float lum = dot(tex, vec3(0.299, 0.587, 0.114));
        float grain = smoothstep(0.18, 0.88, lum);
        vec3 col = mix(uDark, uLight, grain);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

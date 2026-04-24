/**
 * @file Sky Shader — Vertex
 * Passes UV coordinates to the fragment shader for sky rendering
 */

export const skyVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * @file Sky Shader — Fragment
 * Renders a smooth 3-stop gradient sky with sun/moon position and star overlay
 */
export const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorTop;
  uniform vec3 uColorMid;
  uniform vec3 uColorBottom;
  uniform vec2 uSunPosition;   // NDC -1..1
  uniform float uStarIntensity; // 0 = day, 1 = night
  uniform float uSunRadius;
  uniform float uGlowRadius;

  varying vec2 vUv;

  // ── Hash for pseudo-random stars ─────────────────────────────────────────────
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float stars(vec2 uv, float scale) {
    vec2 grid = floor(uv * scale);
    vec2 jitter = vec2(hash(grid), hash(grid + 1.0)) * 0.8;
    float dist = length(fract(uv * scale) - 0.5 - jitter + 0.5);
    float brightness = hash(grid + 42.0);
    float twinkle = 0.7 + 0.3 * sin(uTime * 2.0 + brightness * 6.28);
    return smoothstep(0.06, 0.0, dist) * brightness * twinkle;
  }

  void main() {
    // ── Sky gradient ─────────────────────────────────────────────────────────
    vec3 skyColor;
    if (vUv.y > 0.5) {
      skyColor = mix(uColorMid, uColorTop, (vUv.y - 0.5) * 2.0);
    } else {
      skyColor = mix(uColorBottom, uColorMid, vUv.y * 2.0);
    }

    // ── Sun / Moon disc ──────────────────────────────────────────────────────
    vec2 sunUv = uSunPosition * 0.5 + 0.5;
    float sunDist = length(vUv - sunUv);
    float sunDisc = smoothstep(uSunRadius, uSunRadius * 0.85, sunDist);
    float sunGlow = smoothstep(uGlowRadius, uSunRadius, sunDist) * 0.4;
    vec3 sunColor = mix(vec3(1.0, 0.9, 0.6), vec3(1.0, 1.0, 1.0), uStarIntensity);

    skyColor += sunColor * sunDisc;
    skyColor += sunColor * sunGlow * (1.0 - uStarIntensity * 0.5);

    // ── Stars (night only) ───────────────────────────────────────────────────
    float starField = (stars(vUv, 60.0) + stars(vUv, 120.0) * 0.5) * uStarIntensity;
    skyColor += vec3(starField);

    gl_FragColor = vec4(skyColor, 1.0);
  }
`;

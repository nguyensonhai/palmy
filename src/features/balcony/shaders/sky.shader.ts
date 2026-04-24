/**
 * @file Sky Shader
 * Sky gradient driven by theme: horizon color → zenith color.
 * Golden-hour: #ffcc80 (peach/orange) → #7b1fa2 (soft purple).
 * Night: deep navy → near-black.
 *
 * uTransition [0→1] blends prev and current theme uniforms — driven by GSAP.
 * Stars twinkle via sin(uTime) as specified.
 */

export const skyVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyFragmentShader = /* glsl */ `
  // ── Uniforms ─────────────────────────────────────────────────────────────────
  uniform float uTime;

  // Current theme colors
  uniform vec3 uColorBottom;  // horizon color  e.g. #ffcc80 (golden) / #0D1B2A (night)
  uniform vec3 uColorTop;     // zenith color   e.g. #7b1fa2 (golden) / #000008 (night)

  // GSAP drives uTransition: 0 = previous theme fully shown, 1 = new theme fully shown
  uniform float uTransition;
  uniform vec3  uPrevColorBottom;
  uniform vec3  uPrevColorTop;

  // Sun / Moon
  uniform vec2  uSunPosition;    // NDC -1..1
  uniform float uSunRadius;      // disc angular size
  uniform float uGlowRadius;     // halo angular size
  uniform float uStarIntensity;  // 0 = day, 1 = night (GSAP 5 s transition)
  uniform float uLaptopGlow;     // 0..1.5 blue ambient from laptop screen (GSAP 2 s)

  varying vec2 vUv;

  // ── Pseudo-random hash for star positions ─────────────────────────────────────
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float starField(vec2 uv, float scale) {
    vec2 grid  = floor(uv * scale);
    vec2 local = fract(uv * scale) - 0.5;
    vec2 jitter = vec2(hash(grid), hash(grid + 1.0)) * 0.7;
    float dist  = length(local - jitter);
    float brightness = hash(grid + 42.0);
    // Twinkling: each star has an individual phase driven by brightness seed
    float twinkle = 0.6 + 0.4 * sin(uTime * 2.0 + brightness * 6.28318);
    return smoothstep(0.055, 0.0, dist) * brightness * twinkle;
  }

  void main() {
    // ── Interpolate between previous and current theme (GSAP proxy) ───────────
    vec3 blendedBottom = mix(uPrevColorBottom, uColorBottom, uTransition);
    vec3 blendedTop    = mix(uPrevColorTop,    uColorTop,    uTransition);

    // ── Sky gradient — powered-curve UV for a natural horizon glow ────────────
    vec3 skyColor = mix(blendedBottom, blendedTop, pow(vUv.y, 0.6));

    // ── Sun / Moon disc + soft halo ───────────────────────────────────────────
    vec2  sunUv = uSunPosition * 0.5 + 0.5;
    float dist  = length(vUv - sunUv);
    float disc  = smoothstep(uSunRadius, uSunRadius * 0.85, dist);
    float glow  = smoothstep(uGlowRadius, uSunRadius, dist) * 0.45;
    // Warm sun during day, cool moon at night
    vec3 sunCol = mix(vec3(1.0, 0.85, 0.5), vec3(0.9, 0.95, 1.0), uStarIntensity);
    skyColor += sunCol * (disc + glow * (1.0 - uStarIntensity * 0.6));

    // ── Stars — fade in over 5 s (uStarIntensity driven by GSAP) ─────────────
    float stars = (starField(vUv, 55.0) + starField(vUv, 110.0) * 0.5) * uStarIntensity;
    skyColor += vec3(stars);

    // ── Laptop blue glow on lower sky at night — GSAP 2 s ────────────────────
    float laptopBlue = uLaptopGlow * smoothstep(0.5, 0.0, vUv.y) * 0.12;
    skyColor += vec3(0.1, 0.3, 1.0) * laptopBlue;

    gl_FragColor = vec4(skyColor, 1.0);
  }
`;

/**
 * @file Coffee Smoke Shader
 * Each particle is a tiny plane driven entirely by the vertex shader.
 * Perlin turbulence curves the smoke paths (non-linear, organic movement).
 * Geometry twisting in the vertex shader makes 2D planes appear to spiral in 3D.
 * Life-cycle: particles grow larger and fade out (alpha → 0) as they rise.
 */

export const smokeVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWindTurbulence; // Perlin noise strength for curved smoke paths

  attribute float aOffset;  // per-particle time phase offset (baked at init)
  attribute float aScale;   // per-particle size seed

  varying float vAlpha;
  varying vec2  vUv;

  // 1D value noise for smooth turbulence
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float noise(float t) {
    float i = floor(t); float f = fract(t);
    return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
  }

  void main() {
    vUv = uv;

    // Normalised particle lifetime [0, 1]: 0 = just born, 1 = fully dissipated
    float life = fract(uTime * 0.18 + aOffset);

    // ── Vertical rise ──────────────────────────────────────────────────────────
    float rise = life * 2.2;

    // ── Perlin turbulence for curved, non-linear smoke paths ──────────────────
    float turbX = (noise(life * 3.0 + aOffset * 7.1) - 0.5) * uWindTurbulence;
    float turbZ = (noise(life * 4.5 + aOffset * 3.3) - 0.5) * uWindTurbulence * 0.5;

    // ── Geometry Twisting — makes flat planes appear to spiral in 3D space ────
    float twist = life * 1.8;
    float tX = position.x * cos(twist) - position.z * sin(twist);
    float tZ = position.x * sin(twist) + position.z * cos(twist);

    // ── Particles grow as they rise: scale up from 0.4x to 2.0x ─────────────
    float scaleFactor = (0.4 + life * 1.6) * (0.8 + aScale * 0.4);

    vec3 displaced = vec3(
      tX * scaleFactor + turbX,
      position.y * scaleFactor + rise,
      tZ * scaleFactor + turbZ
    );

    // ── Alpha fade: full opacity mid-life, transparent at birth and death ─────
    vAlpha = (1.0 - smoothstep(0.55, 1.0, life)) * 0.55;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

export const smokeFragmentShader = /* glsl */ `
  uniform sampler2D uSmokeTex;  // soft radial gradient — white center, black edges
  uniform vec3      uSmokeColor;

  varying float vAlpha;
  varying vec2  vUv;

  void main() {
    // Red channel of a grayscale smoke puff texture drives opacity
    float texAlpha   = texture2D(uSmokeTex, vUv).r;
    float finalAlpha = texAlpha * vAlpha;

    if (finalAlpha < 0.01) discard;

    gl_FragColor = vec4(uSmokeColor, finalAlpha);
  }
`;

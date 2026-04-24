/**
 * @file Water Shader
 * Animated water surface with shimmer, wave distortion, and reflection
 */

export const waterVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmplitude;
  uniform float uWaveSpeed;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;

    // ── Vertex displacement for waves ────────────────────────────────────────
    float wave1 = sin(position.x * 2.0 + uTime * uWaveSpeed) * uWaveAmplitude;
    float wave2 = sin(position.x * 3.5 + uTime * uWaveSpeed * 0.7 + 1.5) * uWaveAmplitude * 0.5;
    float elevation = wave1 + wave2;
    vElevation = elevation;

    vec3 displaced = position + vec3(0.0, elevation, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

export const waterFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uWaterColor;
  uniform vec3 uReflectionColor;
  uniform float uShininess;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // ── Animated UV for shimmer ──────────────────────────────────────────────
    vec2 shimmerUv = vUv + vec2(
      sin(vUv.y * 10.0 + uTime * 0.5) * 0.01,
      cos(vUv.x * 8.0 + uTime * 0.4) * 0.01
    );

    // ── Water color blend ────────────────────────────────────────────────────
    float shimmerFactor = (vElevation + 0.1) * 5.0;
    vec3 waterColor = mix(uWaterColor, uReflectionColor, shimmerFactor * uShininess);

    // ── Foam highlight at wave crests ────────────────────────────────────────
    float foam = smoothstep(0.05, 0.08, vElevation);
    waterColor = mix(waterColor, vec3(1.0), foam * 0.3);

    // ── Edge transparency ────────────────────────────────────────────────────
    float alpha = 0.85 - smoothstep(0.8, 1.0, vUv.y) * 0.3;

    gl_FragColor = vec4(waterColor, alpha);
  }
`;

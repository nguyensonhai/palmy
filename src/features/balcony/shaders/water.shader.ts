/**
 * @file Water Shader
 * Implements "Specular Mapping" on a 2D plane: a DirectionalLight (warm orange)
 * casts animated specular highlights across the ocean surface — the anime shimmer effect.
 * uTransition blends water colors between theme states.
 */

export const waterVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmplitude;
  uniform float uWaveSpeed;

  varying vec2  vUv;
  varying float vElevation;
  varying vec3  vPosition;

  void main() {
    vUv       = uv;
    vPosition = position;

    // Primary wave travels along Y (depth direction on tilted plane) — from the
    // camera's view these appear as waves receding toward the horizon.
    // A secondary X cross-wave breaks the corrugated symmetry for a natural look.
    float w1   = sin(position.y * 0.9 + uTime * uWaveSpeed) * uWaveAmplitude;
    float w2   = sin(position.y * 1.7 + position.x * 0.3 + uTime * uWaveSpeed * 0.65 + 1.3) * uWaveAmplitude * 0.45;
    float w3   = sin(position.x * 0.5 + uTime * uWaveSpeed * 0.4 + 2.1) * uWaveAmplitude * 0.2;
    float elev = w1 + w2 + w3;
    vElevation = elev;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, elev, 0.0), 1.0);
  }
`;

export const waterFragmentShader = /* glsl */ `
  // ── Uniforms ─────────────────────────────────────────────────────────────────
  uniform float uTime;
  uniform vec3  uWaterColor;        // base ocean tint
  uniform vec3  uReflectionColor;   // sky/sun reflection tint
  uniform float uWaveAmplitude;     // shared with vertex shader — used for shimmer normalisation
  uniform float uShininess;         // specular exponent
  uniform vec3  uSunDirection;      // normalised light dir for specular calculation

  // Theme transition blend (matches GSAP sky transition timing)
  uniform float uTransition;
  uniform vec3  uPrevWaterColor;
  uniform vec3  uPrevReflectionColor;

  varying vec2  vUv;
  varying float vElevation;
  varying vec3  vPosition;

  void main() {
    // ── Blend water colors via GSAP-driven uTransition ────────────────────────
    vec3 waterCol = mix(uPrevWaterColor,      uWaterColor,      uTransition);
    vec3 reflCol  = mix(uPrevReflectionColor, uReflectionColor, uTransition);

    // ── UV shimmer distortion (anime-style surface noise) ─────────────────────
    vec2 shimUv = vUv + vec2(
      sin(vUv.y * 12.0 + uTime * 0.6) * 0.008,
      cos(vUv.x * 9.0  + uTime * 0.45) * 0.006
    );

    // ── Specular highlight — approximate normal from wave elevation gradient ──
    vec3  fakeNormal = normalize(vec3(-vElevation * 3.0, 1.0, 0.3));
    float spec       = pow(max(dot(fakeNormal, uSunDirection), 0.0), uShininess);

    // ── Blend base + reflection + specular ────────────────────────────────────
    float shimmerFactor = (vElevation + uWaveAmplitude) / (uWaveAmplitude * 2.0);
    vec3  color         = mix(waterCol, reflCol, shimmerFactor * 0.5);
    color += reflCol * spec * 0.6;

    // ── Foam at wave crests ───────────────────────────────────────────────────
    float foam = smoothstep(0.04, 0.07, vElevation);
    color = mix(color, vec3(1.0), foam * 0.35);

    // ── Edge transparency fade toward horizon ─────────────────────────────────
    float alpha = 0.88 - smoothstep(0.75, 1.0, vUv.y) * 0.35;

    gl_FragColor = vec4(color, alpha);
  }
`;

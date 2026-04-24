/**
 * @file Firefly Shader
 * Per-particle vertex shader drives organic 3-axis bobbing motion.
 * Fragment shader renders a soft glow disc using gl_PointCoord.
 * Twinkling achieved via sin(uTime) with an individual phase per particle.
 * GPU Points — all particles drawn in a single draw call.
 */

export const fireflyVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio; // for consistent point size across display densities

  attribute float aOffset;     // random time-phase seed per particle
  attribute float aSpeed;      // individual bob speed multiplier
  attribute vec3  aAmplitude;  // per-axis bob amplitude

  varying float vGlow;

  void main() {
    // Organic 3-axis bobbing — each axis has a slightly different frequency
    vec3 pos  = position;
    pos.x += sin(uTime * aSpeed       + aOffset * 6.28318) * aAmplitude.x;
    pos.y += sin(uTime * aSpeed * 0.7 + aOffset * 4.11)    * aAmplitude.y;
    pos.z += cos(uTime * aSpeed * 0.5 + aOffset * 2.33)    * aAmplitude.z;

    // Individual twinkling intensity [0.1, 1.0]
    vGlow = 0.55 + 0.45 * sin(uTime * 3.0 + aOffset * 12.566);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    // Size attenuated by depth — closer fireflies appear larger
    gl_PointSize = (uPixelRatio * 6.0 * vGlow) * (1.0 / -mvPos.z);
    gl_Position  = projectionMatrix * mvPos;
  }
`;

export const fireflyFragmentShader = /* glsl */ `
  uniform vec3  uColor;   // warm yellow-green e.g. #AAFF66
  uniform float uOpacity; // GSAP starIntensity fade — set each frame from JS

  varying float vGlow;

  void main() {
    // Distance from point center — creates circular soft disc
    float dist     = length(gl_PointCoord - 0.5);
    float strength = 1.0 - smoothstep(0.0, 0.5, dist);
    // Power curve for a tighter, more luminous core
    strength = pow(strength, 2.2);

    if (strength < 0.01) discard;

    gl_FragColor = vec4(uColor, strength * vGlow * uOpacity);
  }
`;

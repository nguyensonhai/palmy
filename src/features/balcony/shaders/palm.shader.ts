/**
 * @file Palm Leaf Sway Shader
 * Vertex shader simulates wind by displacing vertices based on their height (UV.y).
 * Leaf tips displace more than the base — natural canopy motion.
 * Perlin-style noise introduces irregular gusts for organic, non-repeating movement.
 * Night mode renders palms as black silhouettes by zeroing out diffuse color.
 */

export const palmVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWindStrength;   // Base sway amplitude (world units)
  uniform float uWindFrequency;  // Wave frequency along time axis
  uniform float uNightMode;      // 0 = full color, 1 = silhouette mode

  varying vec2  vUv;
  varying float vIsNight;

  // Simple value noise for irregular gust speeds
  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  float noise(float t) {
    float i = floor(t);
    float f = fract(t);
    float u = f * f * (3.0 - 2.0 * f); // smoothstep
    return mix(hash(i), hash(i + 1.0), u);
  }

  void main() {
    vUv     = uv;
    vIsNight = uNightMode;

    // Height factor: 0 at trunk base (uv.y == 0), 1 at leaf tip (uv.y == 1)
    // Tip displacement is max; base is anchored.
    float heightFactor = uv.y;

    // Irregular gust speed via noise — prevents mechanical periodicity
    float gustSpeed = noise(uTime * 0.3 + position.x * 0.1) * 2.0 + 0.5;
    float sway = sin(uTime * uWindFrequency * gustSpeed + position.x * 0.5)
                  * uWindStrength * heightFactor;

    // Micro-flutter at tips for a secondary high-frequency vibration
    float flutter = sin(uTime * uWindFrequency * 3.5 + position.y * 2.0)
                     * uWindStrength * 0.25 * heightFactor;

    vec3 displaced = position + vec3(sway + flutter, 0.0, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

export const palmFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float     uNightMode;   // 0 = full color, 1 = silhouette (black)
  uniform float     uTransition;  // theme crossfade progress

  varying vec2  vUv;
  varying float vIsNight;

  void main() {
    vec4 texColor = texture2D(uTexture, vUv);
    if (texColor.a < 0.05) discard; // alpha cutout — transparent areas removed

    // Night silhouette: zero out diffuse, render as dark shape against the star sky
    vec3 silhouetteColor = vec3(0.04, 0.04, 0.08);
    vec3 finalColor = mix(texColor.rgb, silhouetteColor, uNightMode);

    gl_FragColor = vec4(finalColor, texColor.a);
  }
`;

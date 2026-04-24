/**
 * @file Scene configuration
 * Depth layout follows the spec table:
 *   Foreground  Z =  200-300  parallax speed 1.0   (balcony rail, coffee, laptop)
 *   Midground   Z =    0-150  parallax speed 0.4-0.6 (palms, sand, ocean)
 *   Background  Z = -500..-100 parallax speed 0.05-0.1 (sky, distant sea, clouds)
 *
 * Camera: PerspectiveCamera FOV 25-45° (narrow, like traditional animation).
 * Spec: narrow FOV compresses layers to feel like a painted frame.
 */

import type { ParallaxLayer, CameraConfig } from '@/types';

/** Spec: "FOV 25-45 degrees to compress layers, animation-frame feel" */
export const CAMERA_CONFIG: CameraConfig = {
  fov: 35,       // mid-spec value
  near: 0.1,
  far: 1000,
  position: [0, 0, 300],
  target: [0, 0, 0],
};

/** Max world-unit displacement applied to a layer at full mouse deflection */
export const PARALLAX_STRENGTH = 40;
/** Lerp smoothing factor per frame */
export const PARALLAX_LERP_FACTOR = 0.05;

/**
 * Scene layer stack ordered back → front (most-negative Z = furthest away).
 * parallaxFactor maps to spec's "movement speed ratio".
 */
export const SCENE_LAYERS: ParallaxLayer[] = [
  // ── Background — Z: -500..-100, speed 0.05-0.1 ───────────────────────────
  {
    id: 'sky',
    depth: -400,
    parallaxFactor: 0.0,  // Sky is driven by shader; no parallax offset
    texturePath: '',
    position: [0, 0, -400],
    scale: [1200, 675, 1],
    opacity: 1,
  },
  {
    id: 'distant-ocean',
    depth: -300,
    parallaxFactor: 0.07, // spec range 0.05-0.1
    texturePath: '/textures/environment/ocean-distant.png',
    position: [0, -80, -300],
    scale: [900, 200, 1],
    opacity: 1,
  },
  {
    id: 'clouds',
    depth: -250,
    parallaxFactor: 0.05,
    texturePath: '/textures/environment/clouds.png',
    position: [0, 120, -250],
    scale: [800, 200, 1],
    opacity: 0.85,
  },

  // ── Midground — Z: 0-150, speed 0.4-0.6 ──────────────────────────────────
  {
    id: 'palm-trees-far',
    depth: -100,
    parallaxFactor: 0.45,
    texturePath: '/textures/environment/palms-far.png',
    position: [0, 30, -100],
    scale: [700, 400, 1],
    opacity: 1,
  },
  {
    id: 'beach-sand',
    depth: -50,
    parallaxFactor: 0.55,
    texturePath: '/textures/environment/beach-sand.png',
    position: [0, -120, -50],
    scale: [600, 150, 1],
    opacity: 1,
  },
  {
    id: 'ocean-mid',
    depth: -30,
    parallaxFactor: 0.5,
    texturePath: '', // Rendered by WaterMesh shader — no texture layer needed
    position: [0, -100, -30],
    scale: [600, 160, 1],
    opacity: 1,
  },

  // ── Foreground — Z: 200-300, speed 1.0 ───────────────────────────────────
  {
    id: 'balcony-rail',
    depth: 200,
    parallaxFactor: 0.9,
    texturePath: '/textures/environment/balcony-rail.png',
    position: [0, -180, 200],
    scale: [700, 160, 1],
    opacity: 1,
  },
  {
    id: 'coffee-table',
    depth: 240,
    parallaxFactor: 1.0,
    texturePath: '/textures/environment/coffee-table.png',
    position: [120, -150, 240],
    scale: [200, 160, 1],
    opacity: 1,
  },
  {
    id: 'laptop',
    depth: 240,
    parallaxFactor: 1.0,
    texturePath: '/textures/environment/laptop.png',
    position: [-60, -140, 240],
    scale: [180, 140, 1],
    opacity: 1,
  },
  {
    id: 'foreground-plants',
    depth: 280,
    parallaxFactor: 1.0,
    texturePath: '/textures/environment/plants-fg.png',
    position: [-260, -60, 280],
    scale: [220, 320, 1],
    opacity: 1,
  },
];

/** Texture settings per spec optimization table */
export const TEXTURE_SETTINGS = {
  wrapMode: 'RepeatWrapping',          // for tiling clouds and water
  minFilter: 'LinearMipmapLinearFilter',
  anisotropy: 8,                       // spec: 4 or 8 for angled surfaces
} as const;

/** Palm wind shader parameters */
export const PALM_SHADER_CONFIG = {
  windStrength:  0.035,
  windFrequency: 0.8,
} as const;

/** Coffee smoke system parameters */
export const SMOKE_CONFIG = {
  particleCount:   28,
  windTurbulence:  0.18,
  position:        [120, -90, 250] as [number, number, number],
  color:           '#e8d5b7',
} as const;

/** Firefly particle system parameters */
export const FIREFLY_CONFIG = {
  count:    60,
  color:    '#aaff66',
  spread:   [250, 160, 80] as [number, number, number],
  position: [-60, 0, 80]   as [number, number, number],
} as const;

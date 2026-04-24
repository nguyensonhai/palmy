/**
 * @file Scene configuration
 * Defines all parallax layers and their properties for the Lofi Balcony scene
 * Layers are ordered back-to-front (negative Z = further back)
 */

import type { ParallaxLayer, CameraConfig } from '@/types';

/** Camera configuration for the 2.5D perspective */
export const CAMERA_CONFIG: CameraConfig = {
  fov: 60,
  near: 0.1,
  far: 100,
  position: [0, 0, 5],
  target: [0, 0, 0],
};

/** Parallax sensitivity: how much the scene reacts to mouse movement */
export const PARALLAX_STRENGTH = 0.08;
export const PARALLAX_LERP_FACTOR = 0.05; // Smoothing factor

/** Scene layer stack — ordered from furthest (sky) to nearest (foreground) */
export const SCENE_LAYERS: ParallaxLayer[] = [
  {
    id: 'sky',
    depth: -8,
    parallaxFactor: 0.0,
    texturePath: '', // Dynamic shader — no texture
    position: [0, 0, -8],
    scale: [32, 18, 1],
    opacity: 1,
  },
  {
    id: 'distant-ocean',
    depth: -6,
    parallaxFactor: 0.1,
    texturePath: '/textures/environment/ocean-distant.png',
    position: [0, -1.5, -6],
    scale: [24, 4, 1],
    opacity: 1,
  },
  {
    id: 'palm-trees-far',
    depth: -5,
    parallaxFactor: 0.2,
    texturePath: '/textures/environment/palms-far.png',
    position: [0, 0, -5],
    scale: [20, 10, 1],
    opacity: 1,
  },
  {
    id: 'ocean-mid',
    depth: -3,
    parallaxFactor: 0.4,
    texturePath: '/textures/environment/ocean-mid.png',
    position: [0, -2, -3],
    scale: [18, 5, 1],
    opacity: 1,
  },
  {
    id: 'balcony-rail',
    depth: -1,
    parallaxFactor: 0.7,
    texturePath: '/textures/environment/balcony-rail.png',
    position: [0, -3, -1],
    scale: [16, 4, 1],
    opacity: 1,
  },
  {
    id: 'coffee-table',
    depth: 0,
    parallaxFactor: 0.85,
    texturePath: '/textures/environment/coffee-table.png',
    position: [1.5, -2.5, 0],
    scale: [4, 3, 1],
    opacity: 1,
  },
  {
    id: 'foreground-plants',
    depth: 1,
    parallaxFactor: 1.0,
    texturePath: '/textures/environment/plants-fg.png',
    position: [-3, -1, 1],
    scale: [6, 8, 1],
    opacity: 1,
  },
];

/** Animatable sprite configs */
export const ANIMATED_SPRITES = {
  palmLeaves: {
    atlasKey: 'palm-sway',
    fps: 12,
    loop: true,
    frameCount: 8,
  },
  waterShimmer: {
    atlasKey: 'water-shimmer',
    fps: 24,
    loop: true,
    frameCount: 16,
  },
  coffeeSteam: {
    atlasKey: 'steam',
    fps: 8,
    loop: true,
    frameCount: 6,
  },
} as const;

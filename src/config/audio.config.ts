/**
 * @file Audio configuration
 * Defines spatial audio sources anchored to 3D scene positions
 * All positions correspond to scene layer coordinates
 */

import type { SpatialAudioSource } from '@/types';

export const AUDIO_SOURCES: SpatialAudioSource[] = [
  // ── Ambient ────────────────────────────────────────────────────────────────
  {
    id: 'ocean-waves',
    category: 'ambient',
    src: '/sounds/ambient/ocean-waves.mp3',
    position: [0, -2, -4],
    loop: true,
    volume: 0.6,
    rolloffFactor: 0.5,
    refDistance: 5,
    maxDistance: 30,
  },
  {
    id: 'birds-morning',
    category: 'ambient',
    src: '/sounds/ambient/birds.mp3',
    position: [3, 2, -5],
    loop: true,
    volume: 0.3,
    rolloffFactor: 1,
    refDistance: 3,
    maxDistance: 20,
    themes: ['day'],
  },
  {
    id: 'crickets-night',
    category: 'ambient',
    src: '/sounds/ambient/crickets.mp3',
    position: [-2, 0, -3],
    loop: true,
    volume: 0.4,
    rolloffFactor: 1,
    refDistance: 3,
    maxDistance: 20,
    themes: ['night'],
  },
  {
    id: 'wind-breeze',
    category: 'ambient',
    src: '/sounds/ambient/wind.mp3',
    position: [0, 1, -2],
    loop: true,
    volume: 0.2,
    rolloffFactor: 0.3,
    refDistance: 8,
    maxDistance: 50,
  },

  // ── SFX ────────────────────────────────────────────────────────────────────
  {
    id: 'coffee-cup',
    category: 'sfx',
    src: '/sounds/sfx/coffee-stir.mp3',
    position: [1.5, -2.5, 0],
    loop: false,
    volume: 0.5,
    rolloffFactor: 2,
    refDistance: 1,
    maxDistance: 5,
  },
];

export const DEFAULT_MASTER_VOLUME = 0.8;
export const DEFAULT_CATEGORY_VOLUMES = {
  ambient: 0.7,
  sfx: 0.8,
  music: 0.6,
} as const;

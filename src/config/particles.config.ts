/**
 * @file Particle systems configuration
 * Visual particle effects anchored to specific scene regions
 */

import type { ParticleSystemConfig } from '@/types';

export const PARTICLE_SYSTEMS: ParticleSystemConfig[] = [
  {
    type: 'fireflies',
    count: 60,
    position: [-1, 0, -2],
    spread: [6, 4, 2],
    speed: 0.3,
    size: 0.06,
    color: '#AAFF77',
    opacity: 0.85,
    themes: ['night'],
  },
  {
    type: 'stars',
    count: 300,
    position: [0, 3, -7],
    spread: [20, 8, 1],
    speed: 0.01,
    size: 0.04,
    color: '#FFFFFF',
    opacity: 0.9,
    themes: ['night'],
  },
  {
    type: 'coffee-steam',
    count: 20,
    position: [1.5, -2.0, 0],
    spread: [0.3, 1.5, 0.1],
    speed: 0.4,
    size: 0.12,
    color: '#E8D5B7',
    opacity: 0.4,
  },
  {
    type: 'dust',
    count: 40,
    position: [0, 0, -1],
    spread: [10, 6, 1],
    speed: 0.05,
    size: 0.025,
    color: '#FFD59E',
    opacity: 0.3,
    themes: ['day', 'golden-hour'],
  },
];

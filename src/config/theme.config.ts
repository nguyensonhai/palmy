/**
 * @file Theme configuration
 * Color palette sourced from spec:
 *   Golden Hour horizon: #ffcc80 (peach-orange) → zenith: #7b1fa2 (soft purple)
 *   Night: deep navy #0D1B2A → near-black #000008
 *
 * GSAP transition durations match the spec timing table:
 *   Ambient Light: 3.0 s  |  Sky Gradient: 4.5 s  |  Laptop Glow: 2.0 s  |  Stars: 5.0 s
 */

import type { ThemeConfig } from '@/types';

export const THEME_CONFIGS: Record<string, ThemeConfig> = {
  day: {
    id: 'day',
    label: 'Morning Breeze',
    // Warm azure: light-blue horizon → deeper blue zenith
    skyGradient: ['#87CEEB', '#64B5F6', '#1565C0'],
    ambientIntensity: 1.2,
    fogColor: '#E8F4FD',
    fogNear: 20,
    fogFar: 80,
    timeOfDay: 9,
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    // Spec: peach-orange #ffcc80 at horizon → soft purple #7b1fa2 at zenith
    skyGradient: ['#ffcc80', '#ef6c00', '#7b1fa2'],
    ambientIntensity: 0.85,
    fogColor: '#ff8a50',
    fogNear: 15,
    fogFar: 60,
    timeOfDay: 18,
  },
  night: {
    id: 'night',
    label: 'Midnight Lofi',
    // Spec: deep navy → near-black (dark mode)
    skyGradient: ['#0D1B2A', '#1B263B', '#000008'],
    ambientIntensity: 0.2, // Spec: 0.2 cool blue ambient
    fogColor: '#0D1B2A',
    fogNear: 10,
    fogFar: 50,
    timeOfDay: 23,
  },
} as const;

export const DEFAULT_THEME: ThemeConfig = THEME_CONFIGS.day;

/**
 * GSAP animation durations in seconds — from spec timing table.
 */
export const TRANSITION_DURATIONS = {
  ambientLight:  3.0,
  skyGradient:   4.5,
  laptopGlow:    2.0,
  particleAlpha: 5.0,
  /** Fallback for uniforms not listed in the spec table */
  default:       3.5,
} as const;

/**
 * Shader uniform target values per theme — from spec:
 *   Ambient Light: 1.0 (warm day) → 0.2 (cool night)
 *   Laptop Glow:   0.1 (dim day)  → 1.5 (bright night)
 */
export const THEME_UNIFORM_TARGETS = {
  day: {
    ambientIntensity: 1.2,
    laptopGlow:    0.0,
    starIntensity: 0.0,
    nightMode:     0.0,
  },
  'golden-hour': {
    ambientIntensity: 0.85,
    laptopGlow:    0.1,
    starIntensity: 0.0,
    nightMode:     0.0,
  },
  night: {
    ambientIntensity: 0.2,
    laptopGlow:    1.5,
    starIntensity: 1.0,
    nightMode:     1.0,
  },
} as const;

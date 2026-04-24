/**
 * @file Theme configuration for Lofi Balcony
 * Defines visual parameters for each time-of-day theme
 */

import type { ThemeConfig } from '@/types';

export const THEME_CONFIGS: Record<string, ThemeConfig> = {
  day: {
    id: 'day',
    label: 'Morning Breeze',
    skyGradient: ['#87CEEB', '#B0E2FF', '#E0F7FA'],
    ambientIntensity: 1.2,
    fogColor: '#E8F4FD',
    fogNear: 20,
    fogFar: 80,
    timeOfDay: 9,
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    skyGradient: ['#FF6B35', '#FF8C61', '#FFD166'],
    ambientIntensity: 0.8,
    fogColor: '#FF9F6B',
    fogNear: 15,
    fogFar: 60,
    timeOfDay: 18,
  },
  night: {
    id: 'night',
    label: 'Midnight Lofi',
    skyGradient: ['#0D1B2A', '#1B263B', '#415A77'],
    ambientIntensity: 0.3,
    fogColor: '#1B263B',
    fogNear: 10,
    fogFar: 50,
    timeOfDay: 23,
  },
} as const;

export const DEFAULT_THEME: ThemeConfig = THEME_CONFIGS.day;

export const THEME_TRANSITION_DURATION = 2.5; // seconds

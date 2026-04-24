/**
 * @file Performance configuration
 * GPU-tier based quality presets for optimal rendering on all devices
 */

import type { PerformanceConfig, QualityLevel } from '@/types';

export const QUALITY_PRESETS: Record<QualityLevel, PerformanceConfig> = {
  low: {
    quality: 'low',
    pixelRatio: 1,
    shadowMapSize: 512,
    antialias: false,
    maxParticles: 50,
    enablePostProcessing: false,
  },
  medium: {
    quality: 'medium',
    pixelRatio: 1.5,
    shadowMapSize: 1024,
    antialias: false,
    maxParticles: 150,
    enablePostProcessing: false,
  },
  high: {
    quality: 'high',
    pixelRatio: 2,
    shadowMapSize: 2048,
    antialias: true,
    maxParticles: 300,
    enablePostProcessing: true,
  },
  ultra: {
    quality: 'ultra',
    pixelRatio: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 3) : 2,
    shadowMapSize: 4096,
    antialias: true,
    maxParticles: 600,
    enablePostProcessing: true,
  },
};

/** Map GPU tier (from @react-three/drei's useDetectGPU) to quality level */
export function gpuTierToQuality(tier: number): QualityLevel {
  if (tier <= 0) return 'low';
  if (tier === 1) return 'medium';
  if (tier === 2) return 'high';
  return 'ultra';
}

export const TEXTURE_ATLAS_PATHS = {
  environment: '/textures/atlas/environment-atlas.png',
  sprites: '/textures/atlas/sprites-atlas.png',
  ui: '/textures/atlas/ui-atlas.png',
} as const;

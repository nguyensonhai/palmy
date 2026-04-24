'use client';

/**
 * @file BalconyScene — core Three.js scene component
 * Orchestrates the full 2.5D environment:
 * - Sky shader mesh
 * - Parallax layer sprites
 * - Water shader mesh
 * - Particle systems
 * - Spatial audio listener
 */

import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from '@react-three/drei';
import { useAppStore } from '@/stores/app.store';
import { CAMERA_CONFIG } from '@/config/scene.config';
import { SkyMesh } from './SkyMesh';
import { WaterMesh } from './WaterMesh';
import { ParallaxLayers } from './ParallaxLayers';
import { ParticleSystems } from './ParticleSystems';

export function BalconyScene() {
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);

  return (
    <div className="scene-root">
      <Canvas
        camera={{
          fov: CAMERA_CONFIG.fov,
          near: CAMERA_CONFIG.near,
          far: CAMERA_CONFIG.far,
          position: CAMERA_CONFIG.position,
        }}
        gl={{
          antialias: quality === 'high' || quality === 'ultra',
          powerPreference: 'high-performance',
          alpha: false,
        }}
        dpr={quality === 'low' ? 1 : [1, 2]}
      >
        <PerformanceMonitor
          onDecline={() => setQuality('medium')}
          onIncline={() => setQuality('high')}
        />
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />

        <fog attach="fog" args={['#B0E2FF', 20, 80]} />

        <SkyMesh />
        <WaterMesh />
        <ParallaxLayers />
        <ParticleSystems />
      </Canvas>
    </div>
  );
}

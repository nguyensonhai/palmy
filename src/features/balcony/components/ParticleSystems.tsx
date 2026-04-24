'use client';

/**
 * @file ParticleSystems
 * Renders all active particle systems for the current theme.
 * Each system is a GPU-instanced points mesh for performance.
 */

import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme } from '@/stores/app.store';
import { PARTICLE_SYSTEMS } from '@/config/particles.config';

// ─── Types ────────────────────────────────────────────────────────────────────

type ParticleConfig = (typeof PARTICLE_SYSTEMS)[number];

interface SystemData {
  positions:  Float32Array;
  velocities: Float32Array;
}

// ─── Particle data factory ────────────────────────────────────────────────────
// Module-level factory: Math.random() never appears in the component render path.

function createSystemData(config: ParticleConfig): SystemData {
  const positions  = new Float32Array(config.count * 3);
  const velocities = new Float32Array(config.count * 3);

  for (let i = 0; i < config.count; i++) {
    const i3 = i * 3;
    positions[i3]     = config.position[0] + (Math.random() - 0.5) * config.spread[0];
    positions[i3 + 1] = config.position[1] + (Math.random() - 0.5) * config.spread[1];
    positions[i3 + 2] = config.position[2] + (Math.random() - 0.5) * config.spread[2];

    velocities[i3]     = (Math.random() - 0.5) * config.speed * 0.1;
    velocities[i3 + 1] = Math.random() * config.speed * 0.1;
    velocities[i3 + 2] = 0;
  }
  return { positions, velocities };
}

// ─── Root component ───────────────────────────────────────────────────────────

export function ParticleSystems() {
  const theme = useAppStore(selectTheme);

  const activeSystems = PARTICLE_SYSTEMS.filter(
    (ps) => !ps.themes || ps.themes.includes(theme)
  );

  return (
    <>
      {activeSystems.map((config) => (
        // Key includes theme so the component remounts (and re-seeds) on theme change
        <ParticleSystem key={`${config.type}-${theme}`} config={config} />
      ))}
    </>
  );
}

// ─── Per-system component ─────────────────────────────────────────────────────

interface ParticleSystemProps {
  config: ParticleConfig;
}

function ParticleSystem({ config }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);

  // useState lazy initializer with bound config — runs once per mount.
  // Component remounts on theme change (keyed above), so data refreshes then too.
  const [{ positions, velocities }] = useState<SystemData>(() => createSystemData(config));

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position;
    const arr = pos.array as Float32Array; // BufferAttribute.array is ArrayLike (read-only TS type)
    const t   = clock.getElapsedTime();

    for (let i = 0; i < config.count; i++) {
      const i3 = i * 3;
      arr[i3]     += velocities[i3];
      arr[i3 + 1] += velocities[i3 + 1];

      // Firefly bobbing
      if (config.type === 'fireflies') {
        arr[i3]     += Math.sin(t * 0.5 + i) * 0.003;
        arr[i3 + 1] += Math.cos(t * 0.3 + i * 1.3) * 0.002;
      }

      // Reset particles that drift too far
      const dy = arr[i3 + 1] - config.position[1];
      if (Math.abs(dy) > config.spread[1]) {
        arr[i3 + 1] = config.position[1] - config.spread[1] * 0.5;
      }
    }

    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={config.color}
        size={config.size}
        transparent
        opacity={config.opacity}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

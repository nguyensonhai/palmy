'use client';

/**
 * @file ParticleSystems
 * Renders all active particle systems for the current theme.
 * Each system is a GPU-instanced points mesh for performance.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme } from '@/stores/app.store';
import { PARTICLE_SYSTEMS } from '@/config/particles.config';

export function ParticleSystems() {
  const theme = useAppStore(selectTheme);

  const activeSystems = useMemo(
    () => PARTICLE_SYSTEMS.filter((ps) => !ps.themes || ps.themes.includes(theme)),
    [theme]
  );

  return (
    <>
      {activeSystems.map((config) => (
        <ParticleSystem key={`${config.type}-${theme}`} config={config} />
      ))}
    </>
  );
}

interface ParticleSystemProps {
  config: (typeof PARTICLE_SYSTEMS)[number];
}

function ParticleSystem({ config }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(config.count * 3);
    const velocities = new Float32Array(config.count * 3);

    for (let i = 0; i < config.count; i++) {
      const i3 = i * 3;
      positions[i3] = config.position[0] + (Math.random() - 0.5) * config.spread[0];
      positions[i3 + 1] = config.position[1] + (Math.random() - 0.5) * config.spread[1];
      positions[i3 + 2] = config.position[2] + (Math.random() - 0.5) * config.spread[2];

      velocities[i3] = (Math.random() - 0.5) * config.speed * 0.1;
      velocities[i3 + 1] = Math.random() * config.speed * 0.1;
      velocities[i3 + 2] = 0;
    }

    return { positions, velocities };
  }, [config]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position;
    const t = clock.getElapsedTime();

    for (let i = 0; i < config.count; i++) {
      const i3 = i * 3;
      pos.array[i3] += velocities[i3];
      pos.array[i3 + 1] += velocities[i3 + 1];

      // Firefly bobbing
      if (config.type === 'fireflies') {
        (pos.array as Float32Array)[i3] +=
          Math.sin(t * 0.5 + i) * 0.003;
        (pos.array as Float32Array)[i3 + 1] +=
          Math.cos(t * 0.3 + i * 1.3) * 0.002;
      }

      // Reset particles that drift too far
      const dy = pos.array[i3 + 1] - config.position[1];
      if (Math.abs(dy) > config.spread[1]) {
        pos.array[i3 + 1] = config.position[1] - config.spread[1] * 0.5;
      }
    }

    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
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

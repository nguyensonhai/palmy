'use client';

/**
 * @file FireflySystem
 * GPU Points with a custom vertex/fragment shader for organic bobbing and twinkling.
 * Only rendered when starIntensity > 0 (night theme) — eliminates draw call entirely
 * during day, saving GPU cycles.
 *
 * Spec: "draw thousands of objects with a single draw call" via THREE.Points.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectShaderUniforms } from '@/stores/app.store';
import { FIREFLY_CONFIG } from '@/config/scene.config';
import { fireflyVertexShader, fireflyFragmentShader } from '../shaders/firefly.shader';

export function FireflySystem() {
  const uniforms_s = useAppStore(selectShaderUniforms);
  const pointsRef  = useRef<THREE.Points>(null);

  // Bake random per-particle attributes once at mount
  const { positions, offsets, speeds, amplitudes } = useMemo(() => {
    const n          = FIREFLY_CONFIG.count;
    const positions  = new Float32Array(n * 3);
    const offsets    = new Float32Array(n);
    const speeds     = new Float32Array(n);
    const amplitudes = new Float32Array(n * 3);

    const [cx, cy, cz] = FIREFLY_CONFIG.position;
    const [sx, sy, sz] = FIREFLY_CONFIG.spread;

    for (let i = 0; i < n; i++) {
      positions[i * 3]     = cx + (Math.random() - 0.5) * sx;
      positions[i * 3 + 1] = cy + (Math.random() - 0.5) * sy;
      positions[i * 3 + 2] = cz + (Math.random() - 0.5) * sz;

      offsets[i]           = Math.random() * Math.PI * 2;
      speeds[i]            = 0.4 + Math.random() * 0.8;
      amplitudes[i * 3]     = 8  + Math.random() * 12;
      amplitudes[i * 3 + 1] = 5  + Math.random() * 10;
      amplitudes[i * 3 + 2] = 4  + Math.random() * 6;
    }
    return { positions, offsets, speeds, amplitudes };
  }, []);

  const uniforms = useMemo(() => ({
    uTime:       { value: 0 },
    uColor:      { value: new THREE.Color(FIREFLY_CONFIG.color) },
    uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
  }), []);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
    // Synchronise opacity with the GSAP-driven starIntensity (5 s fade)
    if (pointsRef.current) {
      (pointsRef.current.material as THREE.ShaderMaterial).opacity = uniforms_s.starIntensity;
    }
  });

  // Early-out: skip render entirely during daytime (no draw call cost)
  if (uniforms_s.starIntensity < 0.01) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position"   args={[positions,  3]} />
        <bufferAttribute attach="attributes-aOffset"    args={[offsets,    1]} />
        <bufferAttribute attach="attributes-aSpeed"     args={[speeds,     1]} />
        <bufferAttribute attach="attributes-aAmplitude" args={[amplitudes, 3]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={fireflyVertexShader}
        fragmentShader={fireflyFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

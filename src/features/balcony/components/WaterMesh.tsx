'use client';

/**
 * @file WaterMesh
 * Implements the "Specular Mapping on a 2D plane" technique from spec:
 * a simulated DirectionalLight in warm orange (golden-hour) or cool white (day/night)
 * produces animated specular highlights — the classic anime shimmer effect.
 * uTransition blends water colors between theme states, matching the sky shader timeline.
 */

import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme, selectPrevTheme, selectShaderUniforms } from '@/stores/app.store';
import { waterVertexShader, waterFragmentShader } from '../shaders/water.shader';

/** Per-theme water color palette and sun-light direction */
const WATER_THEME: Record<string, {
  water: string;
  reflection: string;
  sunDir: [number, number, number];
}> = {
  day: {
    water:      '#006994',
    reflection: '#87CEEB',
    sunDir:     [0.6, 0.8, 0.2],
  },
  'golden-hour': {
    // Spec: warm orange DirectionalLight creates tropical shimmer
    water:      '#c0522a',
    reflection: '#ffcc80',
    sunDir:     [0.9, 0.4, 0.2],
  },
  night: {
    water:      '#0D2137',
    reflection: '#415A77',
    sunDir:     [0.0, 1.0, 0.5], // moonlight: more vertical than sun
  },
};

export function WaterMesh() {
  const theme      = useAppStore(selectTheme);
  const prevTheme  = useAppStore(selectPrevTheme);
  const uniforms_s = useAppStore(selectShaderUniforms);

  const cur  = WATER_THEME[theme]     ?? WATER_THEME.day;
  const prev = WATER_THEME[prevTheme] ?? WATER_THEME.day;

  // useState initializer: object created once, stable reference across renders.
  // Nested .value mutations in useFrame are allowed.
  const [uniforms] = useState(() => ({
    uTime:                { value: 0 },
    uWaveAmplitude:       { value: 3.5 },
    uWaveSpeed:           { value: 0.9 },
    uShininess:           { value: 24.0 },
    uSunDirection:        { value: new THREE.Vector3(...cur.sunDir).normalize() },
    uWaterColor:          { value: new THREE.Color(cur.water) },
    uReflectionColor:     { value: new THREE.Color(cur.reflection) },
    uPrevWaterColor:      { value: new THREE.Color(prev.water) },
    uPrevReflectionColor: { value: new THREE.Color(prev.reflection) },
    uTransition:          { value: 1.0 },
  }));

  useFrame(({ clock }) => {
    uniforms.uTime.value       = clock.getElapsedTime();
    uniforms.uTransition.value = uniforms_s.transition;

    // Push live theme colors each frame (cheap .set() — no allocation)
    uniforms.uWaterColor.value.set(cur.water);
    uniforms.uReflectionColor.value.set(cur.reflection);
    uniforms.uPrevWaterColor.value.set(prev.water);
    uniforms.uPrevReflectionColor.value.set(prev.reflection);
    uniforms.uSunDirection.value.set(...cur.sunDir).normalize();
  });

  return (
    <mesh position={[0, -120, 20]} rotation={[-Math.PI * 0.35, 0, 0]}>
      {/* Higher segment count on X for smooth wave silhouette */}
      <planeGeometry args={[600, 160, 48, 12]} />
      <shaderMaterial
        vertexShader={waterVertexShader}
        fragmentShader={waterFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

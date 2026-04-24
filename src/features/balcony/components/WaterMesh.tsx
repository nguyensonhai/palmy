'use client';

/**
 * @file WaterMesh
 * Animated water surface using the water vertex/fragment shaders.
 * Wave parameters vary by theme.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme } from '@/stores/app.store';
import { THEME_CONFIGS } from '@/config/theme.config';
import { waterVertexShader, waterFragmentShader } from '../shaders/water.shader';

const WATER_COLORS: Record<string, { water: string; reflection: string }> = {
  day: { water: '#006994', reflection: '#87CEEB' },
  'golden-hour': { water: '#C25B56', reflection: '#FFD166' },
  night: { water: '#0D2137', reflection: '#415A77' },
};

export function WaterMesh() {
  const theme = useAppStore(selectTheme);
  const colors = WATER_COLORS[theme] ?? WATER_COLORS.day;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWaterColor: { value: new THREE.Color(colors.water) },
      uReflectionColor: { value: new THREE.Color(colors.reflection) },
      uShininess: { value: 0.5 },
      uWaveSpeed: { value: 1.2 },
      uWaveAmplitude: { value: 0.04 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh position={[0, -2, -3]} rotation={[-Math.PI * 0.05, 0, 0]}>
      <planeGeometry args={[20, 5, 32, 8]} />
      <shaderMaterial
        vertexShader={waterVertexShader}
        fragmentShader={waterFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

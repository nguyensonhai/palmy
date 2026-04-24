'use client';

/**
 * @file SkyMesh
 * Full-screen quad rendered with the custom sky GLSL shader.
 * Uniforms are driven by theme config and animated via useFrame.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme } from '@/stores/app.store';
import { THEME_CONFIGS } from '@/config/theme.config';
import { skyVertexShader, skyFragmentShader } from '../shaders/sky.shader';

export function SkyMesh() {
  const theme = useAppStore(selectTheme);
  const meshRef = useRef<THREE.Mesh>(null);
  const config = THEME_CONFIGS[theme];

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorTop: { value: new THREE.Color(config.skyGradient[0]) },
      uColorMid: { value: new THREE.Color(config.skyGradient[1]) },
      uColorBottom: { value: new THREE.Color(config.skyGradient[2]) },
      uSunPosition: { value: new THREE.Vector2(0.5, 0.7) },
      uStarIntensity: { value: theme === 'night' ? 1 : 0 },
      uSunRadius: { value: 0.04 },
      uGlowRadius: { value: 0.15 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -8]} renderOrder={-1}>
      <planeGeometry args={[32, 18]} />
      <shaderMaterial
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

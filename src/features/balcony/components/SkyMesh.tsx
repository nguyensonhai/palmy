'use client';

/**
 * @file SkyMesh
 * Full-screen quad with the sky GLSL shader.
 * Reads shaderUniforms from store (GSAP-driven) and theme colors for uPrevColor/uColor.
 * Spec: uTransition blends between prev and current theme colors.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectTheme, selectPrevTheme, selectShaderUniforms } from '@/stores/app.store';
import { THEME_CONFIGS } from '@/config/theme.config';
import { skyVertexShader, skyFragmentShader } from '../shaders/sky.shader';

export function SkyMesh() {
  const theme      = useAppStore(selectTheme);
  const prevTheme  = useAppStore(selectPrevTheme);
  const uniforms_s = useAppStore(selectShaderUniforms);

  const curConfig  = THEME_CONFIGS[theme];
  const prevConfig = THEME_CONFIGS[prevTheme];

  const uniforms = useMemo(() => ({
    uTime:            { value: 0 },
    // Current theme colors
    uColorBottom:     { value: new THREE.Color(curConfig.skyGradient[0]) },
    uColorTop:        { value: new THREE.Color(curConfig.skyGradient[2]) },
    // Previous theme colors (for mix() interpolation)
    uPrevColorBottom: { value: new THREE.Color(prevConfig.skyGradient[0]) },
    uPrevColorTop:    { value: new THREE.Color(prevConfig.skyGradient[2]) },
    // GSAP-driven uniforms
    uTransition:      { value: 1.0 },
    uStarIntensity:   { value: 0.0 },
    uLaptopGlow:      { value: 0.0 },
    // Sun position
    uSunPosition:     { value: new THREE.Vector2(0.5, 0.72) },
    uSunRadius:       { value: 0.035 },
    uGlowRadius:      { value: 0.14 },
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync uniforms from store (updated by GSAP each frame)
  useFrame(({ clock }) => {
    uniforms.uTime.value          = clock.getElapsedTime();
    uniforms.uTransition.value    = uniforms_s.transition;
    uniforms.uStarIntensity.value = uniforms_s.starIntensity;
    uniforms.uLaptopGlow.value    = uniforms_s.laptopGlow;

    // Push current theme colors
    uniforms.uColorBottom.value.set(curConfig.skyGradient[0]);
    uniforms.uColorTop.value.set(curConfig.skyGradient[2]);
    uniforms.uPrevColorBottom.value.set(prevConfig.skyGradient[0]);
    uniforms.uPrevColorTop.value.set(prevConfig.skyGradient[2]);
  });

  return (
    <mesh position={[0, 0, -400]} renderOrder={-1}>
      <planeGeometry args={[1200, 675]} />
      <shaderMaterial
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

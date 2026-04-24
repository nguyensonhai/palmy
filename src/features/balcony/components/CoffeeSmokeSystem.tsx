'use client';

/**
 * @file CoffeeSmokeSystem
 * Renders animated coffee steam using the smoke shader:
 * - Perlin turbulence curves the rise paths
 * - Geometry twisting makes flat planes appear to spiral in 3D
 * - Life-cycle: particles scale up and fade out as they rise
 */

import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SMOKE_CONFIG } from '@/config/scene.config';
import { smokeVertexShader, smokeFragmentShader } from '../shaders/smoke.shader';

const COUNT = SMOKE_CONFIG.particleCount;

// ─── Particle data factory ────────────────────────────────────────────────────

interface SmokeData {
  offsets: Float32Array;
  scales:  Float32Array;
}

function createSmokeData(): SmokeData {
  const offsets = new Float32Array(COUNT);
  const scales  = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    offsets[i] = Math.random();
    scales[i]  = Math.random();
  }
  return { offsets, scales };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CoffeeSmokeSystem() {
  const meshRef = useRef<THREE.Mesh>(null);

  // useState lazy initializer — Math.random() lives outside render path
  const [{ offsets, scales }] = useState(createSmokeData);

  // useState initializer: object created once, stable reference across renders.
  const [uniforms] = useState(() => ({
    uTime:           { value: 0 },
    uWindTurbulence: { value: SMOKE_CONFIG.windTurbulence },
    uSmokeColor:     { value: new THREE.Color(SMOKE_CONFIG.color) },
    uSmokeTex:       { value: null as THREE.Texture | null },
  }));

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load('/textures/sprites/smoke-puff.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      uniforms.uSmokeTex.value = tex;
    });
  }, [uniforms]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
  });

  const [px, py, pz] = SMOKE_CONFIG.position;

  return (
    <mesh ref={meshRef} position={[px, py, pz]}>
      <planeGeometry args={[12, 12, 1, 1]}>
        <bufferAttribute attach="attributes-aOffset" args={[offsets, 1]} />
        <bufferAttribute attach="attributes-aScale"  args={[scales,  1]} />
      </planeGeometry>
      <shaderMaterial
        vertexShader={smokeVertexShader}
        fragmentShader={smokeFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

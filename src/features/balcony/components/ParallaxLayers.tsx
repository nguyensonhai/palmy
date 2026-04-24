'use client';

/**
 * @file ParallaxLayers
 * Renders all scene layers as textured planes, applying parallax offset
 * based on normalized mouse position from the global store.
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore, selectMouse } from '@/stores/app.store';
import { SCENE_LAYERS, PARALLAX_STRENGTH } from '@/config/scene.config';

export function ParallaxLayers() {
  const mouse = useAppStore(selectMouse);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    // Apply overall group offset for camera bob effect
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      -mouse.x * PARALLAX_STRENGTH * 0.5,
      0.05
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      -mouse.y * PARALLAX_STRENGTH * 0.3,
      0.05
    );
  });

  return (
    <group ref={groupRef}>
      {SCENE_LAYERS.map((layer) => (
        <ParallaxLayer key={layer.id} layer={layer} mouseX={mouse.x} mouseY={mouse.y} />
      ))}
    </group>
  );
}

interface ParallaxLayerProps {
  layer: (typeof SCENE_LAYERS)[number];
  mouseX: number;
  mouseY: number;
}

function ParallaxLayer({ layer, mouseX, mouseY }: ParallaxLayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!meshRef.current || !layer.texturePath) return;
    const targetX = layer.position[0] - mouseX * PARALLAX_STRENGTH * layer.parallaxFactor;
    const targetY = layer.position[1] - mouseY * PARALLAX_STRENGTH * layer.parallaxFactor * 0.5;

    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.05);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.05);
  });

  // Skip render-only layers (e.g. sky is handled by SkyMesh)
  if (!layer.texturePath) return null;

  return (
    <mesh
      ref={meshRef}
      position={layer.position}
      scale={layer.scale}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={layer.opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

'use client';

/**
 * @file ParallaxLayers
 * Renders all scene layers as textured planes, applying parallax offset
 * based on normalized mouse position from the global store.
 *
 * Layers whose texture file has not yet been added to /public/textures/environment/
 * are simply skipped — the sky shader and WaterMesh handle the background scene.
 * The ErrorBoundary + Suspense combo handles texture 404s gracefully.
 */

import { useRef, Suspense, Component } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore, selectMouse } from '@/stores/app.store';
import { SCENE_LAYERS, PARALLAX_STRENGTH } from '@/config/scene.config';

// ─── Error boundary — catches useTexture 404 throws ──────────────────────────

interface ErrorBoundaryProps {
  children: ReactNode;
}

class TextureErrorBoundary extends Component<ErrorBoundaryProps, { error: boolean }> {
  state = { error: false };

  static getDerivedStateFromError() {
    return { error: true };
  }

  render() {
    // If texture 404'd, render nothing — don't crash the scene
    if (this.state.error) return null;
    return this.props.children;
  }
}

// ─── Root component ───────────────────────────────────────────────────────────

export function ParallaxLayers() {
  const mouse    = useAppStore(selectMouse);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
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
  // Skip layers with no texturePath (ocean-mid is handled by WaterMesh)
  if (!layer.texturePath) return null;

  return (
    // ErrorBoundary renders null on 404 — no visible crash, no blocking colored rects
    <TextureErrorBoundary>
      {/* Suspense renders null while loading — same clean behaviour */}
      <Suspense fallback={null}>
        <TexturedLayer layer={layer} mouseX={mouseX} mouseY={mouseY} />
      </Suspense>
    </TextureErrorBoundary>
  );
}

// ─── Textured layer ───────────────────────────────────────────────────────────

function TexturedLayer({ layer, mouseX, mouseY }: ParallaxLayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(layer.texturePath);

  useFrame(() => {
    if (!meshRef.current) return;
    const targetX = layer.position[0] - mouseX * PARALLAX_STRENGTH * layer.parallaxFactor;
    const targetY = layer.position[1] - mouseY * PARALLAX_STRENGTH * layer.parallaxFactor * 0.5;
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.05);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.05);
  });

  return (
    <mesh ref={meshRef} position={layer.position} scale={layer.scale}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={layer.opacity}
        depthWrite={false}
        alphaTest={0.01}
      />
    </mesh>
  );
}

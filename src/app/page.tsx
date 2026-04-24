'use client';

/**
 * @file Home page — entry point for Palmy Lofi Balcony
 * Initializes the 3D scene, HUD, and audio engine on first user interaction.
 */

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { HUD } from '@/components/layout/HUD/HUD';

// Three.js Canvas must be client-only — no SSR
const BalconyScene = dynamic(
  () => import('@/features/balcony/components/BalconyScene').then((m) => m.BalconyScene),
  { ssr: false }
);

export default function HomePage() {
  // Detect GPU/device and set initial quality
  useDeviceCapabilities();

  useEffect(() => {
    // Remove any initial loading overlay
    document.body.classList.add('loaded');
  }, []);

  return (
    <main>
      {/* 3D Canvas (fullscreen, behind HUD) */}
      <BalconyScene />

      {/* Floating UI overlay */}
      <HUD />
    </main>
  );
}

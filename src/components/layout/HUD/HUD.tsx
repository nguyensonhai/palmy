'use client';

/**
 * @file HUD (Heads-Up Display)
 * Floating UI overlay that sits above the Three.js canvas.
 * Contains theme switcher, audio controls, and FPS counter (dev only).
 */

import dynamic from 'next/dynamic';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher/ThemeSwitcher';
import { AudioControls } from '@/components/ui/AudioControls/AudioControls';
import styles from './HUD.module.css';

// Lazy-load FPS counter in dev only
const FpsCounter =
  process.env.NODE_ENV === 'development'
    ? dynamic(() => import('@/components/ui/FpsCounter/FpsCounter').then((m) => m.FpsCounter))
    : null;

export function HUD() {
  return (
    <div className={styles.hud} aria-label="Controls overlay">
      {/* Top-left branding */}
      <div className={styles.brand}>
        <span className={styles.brandIcon}>🌴</span>
        <span className={styles.brandName}>Palmy</span>
      </div>

      {/* Top-center theme switcher */}
      <div className={styles.center}>
        <ThemeSwitcher />
      </div>

      {/* Top-right audio + dev info */}
      <div className={styles.right}>
        <AudioControls />
        {FpsCounter && <FpsCounter />}
      </div>
    </div>
  );
}

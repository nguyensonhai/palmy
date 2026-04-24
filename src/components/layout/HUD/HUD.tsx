'use client';

/**
 * @file HUD (Heads-Up Display)
 * Floating overlay positioned above the Three.js canvas.
 * Grid layout: brand (left) | theme switcher (center) | audio + dev (right).
 * Uses SVG palm-tree icon for the brand mark via next/image.
 */

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher/ThemeSwitcher';
import { AudioControls } from '@/components/ui/AudioControls/AudioControls';
import styles from './HUD.module.css';

// FPS counter is development-only — excluded from production bundle
const FpsCounter =
  process.env.NODE_ENV === 'development'
    ? dynamic(() => import('@/components/ui/FpsCounter/FpsCounter').then((m) => m.FpsCounter))
    : null;

export function HUD() {
  return (
    <div className={styles.hud} aria-label="Controls overlay">
      {/* Brand mark */}
      <div className={styles.brand}>
        <Image
          src="/icons/palm-tree.svg"
          alt="Palmy logo"
          width={28}
          height={28}
          className={styles.brandIcon}
          priority
        />
        <span className={styles.brandName}>Palmy</span>
      </div>

      {/* Theme switcher — center */}
      <div className={styles.center}>
        <ThemeSwitcher />
      </div>

      {/* Audio controls + optional dev info */}
      <div className={styles.right}>
        <AudioControls />
        {FpsCounter && <FpsCounter />}
      </div>
    </div>
  );
}

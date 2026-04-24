'use client';

/**
 * @file ThemeSwitcher
 * Pill-style theme selector with inline SVG icons (no emoji dependencies).
 * Uses next/image for optimised SVG delivery.
 */

import Image from 'next/image';
import { useThemeTransition } from '@/features/balcony/hooks/useThemeTransition';
import { THEME_CONFIGS } from '@/config/theme.config';
import { useAppStore, selectTheme } from '@/stores/app.store';
import type { Theme } from '@/types';
import styles from './ThemeSwitcher.module.css';

const THEMES: Theme[] = ['day', 'golden-hour', 'night'];

const THEME_ICONS: Record<Theme, { src: string; alt: string }> = {
  day:          { src: '/icons/sun.svg',    alt: 'Sun — day theme'         },
  'golden-hour':{ src: '/icons/sunset.svg', alt: 'Sunset — golden hour'    },
  night:        { src: '/icons/moon.svg',   alt: 'Moon — night theme'      },
};

export function ThemeSwitcher() {
  const currentTheme = useAppStore(selectTheme);
  const { transitionTo, isTransitioning } = useThemeTransition();

  return (
    <div className={styles.switcher} role="group" aria-label="Select time of day">
      {THEMES.map((theme) => {
        const config  = THEME_CONFIGS[theme];
        const icon    = THEME_ICONS[theme];
        const isActive = theme === currentTheme;
        return (
          <button
            key={theme}
            className={`${styles.btn} ${isActive ? styles.active : ''}`}
            onClick={() => transitionTo(theme)}
            disabled={isTransitioning}
            aria-pressed={isActive}
            aria-label={config.label}
            title={config.label}
          >
            <Image
              src={icon.src}
              alt={icon.alt}
              width={16}
              height={16}
              className={styles.icon}
            />
            <span className={styles.label}>{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}

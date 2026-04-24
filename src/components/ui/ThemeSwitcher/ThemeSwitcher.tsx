'use client';

/**
 * @file ThemeSwitcher UI component
 * Pill-style time-of-day selector with animated indicator
 */

import { useThemeTransition } from '@/features/balcony/hooks/useThemeTransition';
import { THEME_CONFIGS } from '@/config/theme.config';
import { useAppStore, selectTheme } from '@/stores/app.store';
import type { Theme } from '@/types';
import styles from './ThemeSwitcher.module.css';

const THEMES: Theme[] = ['day', 'golden-hour', 'night'];

const THEME_ICONS: Record<Theme, string> = {
  day: '☀️',
  'golden-hour': '🌅',
  night: '🌙',
};

export function ThemeSwitcher() {
  const currentTheme = useAppStore(selectTheme);
  const { transitionTo, isTransitioning } = useThemeTransition();

  return (
    <div className={styles.switcher} role="group" aria-label="Select time of day">
      {THEMES.map((theme) => {
        const config = THEME_CONFIGS[theme];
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
            <span className={styles.icon}>{THEME_ICONS[theme]}</span>
            <span className={styles.label}>{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}

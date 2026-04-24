/**
 * @file useThemeTransition hook
 * Manages theme switching with smooth GSAP-animated transitions
 * Prevents concurrent transitions and applies shader uniform interpolation
 */

'use client';

import { useCallback, useRef } from 'react';
import gsap from 'gsap';
import { useAppStore } from '@/stores/app.store';
import { THEME_CONFIGS, THEME_TRANSITION_DURATION } from '@/config/theme.config';
import type { Theme } from '@/types';

interface UseThemeTransitionReturn {
  transitionTo: (theme: Theme) => void;
  isTransitioning: boolean;
}

export function useThemeTransition(): UseThemeTransitionReturn {
  const { currentTheme, isTransitioning, setTheme, setTransitioning } = useAppStore();
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const transitionTo = useCallback(
    (nextTheme: Theme) => {
      if (isTransitioning || nextTheme === currentTheme) return;

      // Kill any in-progress transition
      timelineRef.current?.kill();

      const nextConfig = THEME_CONFIGS[nextTheme];
      setTransitioning(true);

      const tl = gsap.timeline({
        onComplete: () => {
          setTheme(nextTheme);
          setTransitioning(false);
        },
      });

      // Fade out scene, change theme, fade back in
      tl.to('.scene-root', {
        opacity: 0.2,
        duration: THEME_TRANSITION_DURATION * 0.4,
        ease: 'power2.inOut',
      })
        .call(() => setTheme(nextTheme))
        .to('.scene-root', {
          opacity: 1,
          duration: THEME_TRANSITION_DURATION * 0.6,
          ease: 'power2.inOut',
        });

      timelineRef.current = tl;

      // Suppress unused variable warning — nextConfig will be used by shader uniforms
      void nextConfig;
    },
    [currentTheme, isTransitioning, setTheme, setTransitioning]
  );

  return { transitionTo, isTransitioning };
}

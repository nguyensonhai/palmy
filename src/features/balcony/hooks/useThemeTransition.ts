/**
 * @file useThemeTransition hook
 * Spec GSAP timing table (seconds):
 *   AmbientLight  → 3.0s
 *   Sky Gradient  → 4.5s  (drives uTransition uniform on all shaders)
 *   Laptop Glow   → 2.0s
 *   Particle Alpha → 5.0s
 *
 * uTransition uniform propagated to SkyMesh, WaterMesh, PalmMesh via global store.
 */

'use client';

import { useCallback, useRef } from 'react';
import gsap from 'gsap';
import { useAppStore } from '@/stores/app.store';
import {
  THEME_CONFIGS,
  THEME_UNIFORM_TARGETS,
  TRANSITION_DURATIONS,
} from '@/config/theme.config';
import type { Theme } from '@/types';

interface UseThemeTransitionReturn {
  transitionTo: (theme: Theme) => void;
  isTransitioning: boolean;
}

export function useThemeTransition(): UseThemeTransitionReturn {
  const { currentTheme, isTransitioning, setTheme, setTransitioning, setShaderUniforms } =
    useAppStore();
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);

  const transitionTo = useCallback(
    (nextTheme: Theme) => {
      if (isTransitioning || nextTheme === currentTheme) return;

      // Kill any in-progress transition cleanly
      masterTlRef.current?.kill();

      const nextConfig  = THEME_CONFIGS[nextTheme];
      const nextUniforms = THEME_UNIFORM_TARGETS[nextTheme];
      const prevUniforms = THEME_UNIFORM_TARGETS[currentTheme];

      setTransitioning(true);

      // Proxy object — GSAP tweens its numeric props, R3F reads from store
      const proxy = {
        transition:     0,             // uTransition in all shaders
        ambientLight:   prevUniforms.ambientIntensity,
        laptopGlow:     prevUniforms.laptopGlow,
        starIntensity:  prevUniforms.starIntensity,
        nightMode:      prevUniforms.nightMode,
      };

      const tl = gsap.timeline({
        onUpdate: () => {
          setShaderUniforms({
            transition:    proxy.transition,
            ambientLight:  proxy.ambientLight,
            laptopGlow:    proxy.laptopGlow,
            starIntensity: proxy.starIntensity,
            nightMode:     proxy.nightMode,
          });
        },
        onComplete: () => {
          setTheme(nextTheme);
          setTransitioning(false);
        },
      });

      // ── Spec timing table ────────────────────────────────────────────────────
      // Sky gradient (the main uTransition) — 4.5s
      tl.to(proxy, {
        transition: 1,
        duration: TRANSITION_DURATIONS.skyGradient,
        ease: 'power2.inOut',
      }, 0);

      // Ambient light — 3.0s (starts at same time)
      tl.to(proxy, {
        ambientLight: nextUniforms.ambientIntensity,
        duration: TRANSITION_DURATIONS.ambientLight,
        ease: 'power1.inOut',
      }, 0);

      // Laptop glow — 2.0s (fastest — immediate visual pop of screen)
      tl.to(proxy, {
        laptopGlow: nextUniforms.laptopGlow,
        duration: TRANSITION_DURATIONS.laptopGlow,
        ease: 'power2.in',
      }, 0);

      // Stars / particles — 5.0s (slowest, fade in last)
      tl.to(proxy, {
        starIntensity: nextUniforms.starIntensity,
        nightMode:     nextUniforms.nightMode,
        duration: TRANSITION_DURATIONS.particleAlpha,
        ease: 'power1.inOut',
      }, 0);

      masterTlRef.current = tl;

      // Pre-register the destination theme colors into store so shaders can
      // read both prev + next colors for the mix() interpolation
      setTheme(nextTheme); // Store already needs next theme's color config

      void nextConfig; // referenced by store
    },
    [currentTheme, isTransitioning, setTheme, setTransitioning, setShaderUniforms]
  );

  return { transitionTo, isTransitioning };
}

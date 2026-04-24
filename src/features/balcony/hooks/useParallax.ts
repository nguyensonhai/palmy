/**
 * @file useParallax hook
 * Tracks normalized mouse/touch position and applies smoothed parallax offsets
 * to the Three.js camera and scene layers.
 */

'use client';

import { useEffect, useCallback } from 'react';
import { useAppStore, selectMouse } from '@/stores/app.store';
import { PARALLAX_LERP_FACTOR } from '@/config/scene.config';
import type { MouseState } from '@/types';

interface UseParallaxReturn {
  /** Current smoothed mouse position (-1 to 1 on each axis) */
  mouse: MouseState;
}

export function useParallax(): UseParallaxReturn {
  const setMouse = useAppStore((s) => s.setMouse);
  // Read mouse from the store — reactive state value, not a ref
  const mouse = useAppStore(selectMouse);

  const handleDeviceOrientation = useCallback((e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    const rawX = Math.max(-1, Math.min(1, e.gamma / 30));
    const rawY = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    setMouse({ x: rawX, y: rawY, rawX, rawY });
  }, [setMouse]);

  useEffect(() => {
    // Smoothed RAF loop: interpolates mouse position toward target each frame.
    // Plain function (not useCallback) avoids the temporal dead zone ESLint
    // would flag if the function referenced itself via a useCallback binding.
    let rafId: number;
    const target  = { x: 0, y: 0 };
    let   current = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      target.x = (t.clientX / window.innerWidth) * 2 - 1;
      target.y = -((t.clientY / window.innerHeight) * 2 - 1);
    };

    function smoothUpdate() {
      const nextX = current.x + (target.x - current.x) * PARALLAX_LERP_FACTOR;
      const nextY = current.y + (target.y - current.y) * PARALLAX_LERP_FACTOR;

      if (Math.abs(nextX - current.x) > 0.0001 || Math.abs(nextY - current.y) > 0.0001) {
        current = { x: nextX, y: nextY };
        setMouse({ x: nextX, y: nextY, rawX: target.x, rawY: target.y });
      }
      rafId = requestAnimationFrame(smoothUpdate);
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation as EventListener, { passive: true });

    rafId = requestAnimationFrame(smoothUpdate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation as EventListener);
      cancelAnimationFrame(rafId);
    };
  }, [setMouse, handleDeviceOrientation]);

  return { mouse };
}

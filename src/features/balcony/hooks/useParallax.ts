/**
 * @file useParallax hook
 * Tracks normalized mouse/touch position and applies smoothed parallax offsets
 * to the Three.js camera and scene layers.
 */

'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useAppStore } from '@/stores/app.store';
import { PARALLAX_LERP_FACTOR } from '@/config/scene.config';
import type { MouseState } from '@/types';

interface UseParallaxReturn {
  /** Current smoothed mouse position (-1 to 1 on each axis) */
  mouse: MouseState;
}

export function useParallax(): UseParallaxReturn {
  const setMouse = useAppStore((s) => s.setMouse);
  const mouseRef = useRef<MouseState>({ x: 0, y: 0, rawX: 0, rawY: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const smoothUpdate = useCallback(() => {
    const current = mouseRef.current;
    const target = targetRef.current;

    const nextX = current.x + (target.x - current.x) * PARALLAX_LERP_FACTOR;
    const nextY = current.y + (target.y - current.y) * PARALLAX_LERP_FACTOR;

    if (Math.abs(nextX - current.x) > 0.0001 || Math.abs(nextY - current.y) > 0.0001) {
      mouseRef.current = { ...current, x: nextX, y: nextY };
      setMouse(mouseRef.current);
    }

    rafRef.current = requestAnimationFrame(smoothUpdate);
  }, [setMouse]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const rawX = (e.clientX / window.innerWidth) * 2 - 1;
    const rawY = -((e.clientY / window.innerHeight) * 2 - 1);
    targetRef.current = { x: rawX, y: rawY };
    mouseRef.current = { ...mouseRef.current, rawX, rawY };
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rawX = (touch.clientX / window.innerWidth) * 2 - 1;
    const rawY = -((touch.clientY / window.innerHeight) * 2 - 1);
    targetRef.current = { x: rawX, y: rawY };
    mouseRef.current = { ...mouseRef.current, rawX, rawY };
  }, []);

  const handleDeviceOrientation = useCallback((e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    const rawX = Math.max(-1, Math.min(1, e.gamma / 30));
    const rawY = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    targetRef.current = { x: rawX, y: rawY };
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

    rafRef.current = requestAnimationFrame(smoothUpdate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [handleMouseMove, handleTouchMove, handleDeviceOrientation, smoothUpdate]);

  return { mouse: mouseRef.current };
}

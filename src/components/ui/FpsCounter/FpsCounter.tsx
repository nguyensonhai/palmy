'use client';

/**
 * @file FpsCounter
 * Development-only FPS display using R3F performance monitoring.
 * Only rendered in NODE_ENV=development.
 */

import { useEffect, useRef } from 'react';
import { useAppStore } from '@/stores/app.store';

export function FpsCounter() {
  const setFps = useAppStore((s) => s.setFps);
  const fps = useAppStore((s) => s.fps);
  const lastTimeRef = useRef(performance.now());
  const frameCountRef = useRef(0);

  useEffect(() => {
    let rafId: number;

    const tick = () => {
      frameCountRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [setFps]);

  const color = fps >= 50 ? '#4ade80' : fps >= 30 ? '#facc15' : '#f87171';

  return (
    <div
      style={{
        padding: '0.25rem 0.6rem',
        background: 'rgba(0,0,0,0.5)',
        borderRadius: '0.5rem',
        fontFamily: 'monospace',
        fontSize: '0.7rem',
        color,
        backdropFilter: 'blur(8px)',
      }}
    >
      {fps} fps
    </div>
  );
}

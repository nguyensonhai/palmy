/**
 * @file useDeviceCapabilities hook
 * Detects GPU tier, WebGL2 support, and device type
 * Sets appropriate quality level in the global store on mount
 */

'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/stores/app.store';
import { gpuTierToQuality } from '@/config/performance.config';
import type { DeviceCapabilities } from '@/types';

export function useDeviceCapabilities() {
  const { setCapabilities, setQuality } = useAppStore();

  useEffect(() => {
    const detect = async () => {
      const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
      const isTouch = navigator.maxTouchPoints > 0;

      const canvas = document.createElement('canvas');
      const gl2 = canvas.getContext('webgl2');
      const supportsWebGL2 = !!gl2;
      const maxTextureSize = supportsWebGL2
        ? (gl2 as WebGL2RenderingContext).getParameter(
            (gl2 as WebGL2RenderingContext).MAX_TEXTURE_SIZE
          )
        : 2048;

      let gpuTier = 1;
      if (supportsWebGL2 && maxTextureSize >= 8192 && !isMobile) gpuTier = 2;
      if (!supportsWebGL2 || isMobile) gpuTier = 0;

      const capabilities: DeviceCapabilities = {
        isMobile,
        isTouch,
        supportsWebGL2,
        maxTextureSize,
        gpuTier,
      };

      setCapabilities(capabilities);
      setQuality(gpuTierToQuality(gpuTier));
    };

    detect();
  }, [setCapabilities, setQuality]);
}

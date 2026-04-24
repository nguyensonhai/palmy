/**
 * @file useTextureAtlas hook
 * Efficient GPU memory management via texture atlasing
 * Loads a single atlas texture and returns UV-mapped sub-regions on demand
 */

'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import type { TextureAtlas, AtlasFrame } from '@/types';

interface UseTextureAtlasReturn {
  getFrameUV: (frameName: string) => THREE.Vector4 | null; // x, y, w, h in UV space
  texture: THREE.Texture | null;
}

const atlasCache = new Map<string, THREE.Texture>();

export function useTextureAtlas(atlas: TextureAtlas | null): UseTextureAtlasReturn {
  const texture = useMemo(() => {
    if (!atlas) return null;

    if (atlasCache.has(atlas.imagePath)) {
      return atlasCache.get(atlas.imagePath)!;
    }

    const loader = new THREE.TextureLoader();
    const tex = loader.load(atlas.imagePath);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.colorSpace = THREE.SRGBColorSpace;

    atlasCache.set(atlas.imagePath, tex);
    return tex;
  }, [atlas]);

  const getFrameUV = useMemo(() => {
    return (frameName: string): THREE.Vector4 | null => {
      if (!atlas) return null;

      const frame: AtlasFrame | undefined = atlas.frames[frameName];
      if (!frame) return null;

      // Convert pixel coords to normalized UV
      const u = frame.x / atlas.frameWidth;
      const v = frame.y / atlas.frameHeight;
      const uw = frame.w / atlas.frameWidth;
      const uh = frame.h / atlas.frameHeight;

      return new THREE.Vector4(u, v, uw, uh);
    };
  }, [atlas]);

  return { texture, getFrameUV };
}

/** Dispose all cached atlases — call on app unmount */
export function disposeAtlasCache(): void {
  atlasCache.forEach((texture) => texture.dispose());
  atlasCache.clear();
}

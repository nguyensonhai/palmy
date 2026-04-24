/**
 * @file useAudioEngine hook
 * Manages Web Audio API context and spatial audio sources
 * Uses AudioContext + PannerNode for positional audio anchored to scene layers
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useAppStore, selectAudio } from '@/stores/app.store';
import { AUDIO_SOURCES } from '@/config/audio.config';
import type { SpatialAudioSource, Theme } from '@/types';

interface AudioNode {
  source: AudioBufferSourceNode | null;
  gainNode: GainNode;
  pannerNode: PannerNode;
  buffer: AudioBuffer | null;
}

export function useAudioEngine(currentTheme: Theme) {
  const audioState = useAppStore(selectAudio);
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<Map<string, AudioNode>>(new Map());
  const isInitializedRef = useRef(false);

  /** Initialize AudioContext on first user interaction */
  const initialize = useCallback(async () => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    contextRef.current = new AudioContext();
    const ctx = contextRef.current;

    // Load & setup all audio sources
    await Promise.allSettled(
      AUDIO_SOURCES.map(async (src) => {
        try {
          const gainNode = ctx.createGain();
          const pannerNode = ctx.createPanner();

          // Configure spatial panning
          pannerNode.panningModel = 'HRTF';
          pannerNode.distanceModel = 'inverse';
          pannerNode.refDistance = src.refDistance;
          pannerNode.rolloffFactor = src.rolloffFactor;
          pannerNode.maxDistance = src.maxDistance;
          pannerNode.setPosition(...src.position);

          pannerNode.connect(gainNode);
          gainNode.connect(ctx.destination);

          const response = await fetch(src.src);
          const arrayBuffer = await response.arrayBuffer();
          const buffer = await ctx.decodeAudioData(arrayBuffer);

          nodesRef.current.set(src.id, { source: null, gainNode, pannerNode, buffer });
        } catch {
          // Asset may not exist during development — fail silently
        }
      })
    );
  }, []);

  /** Start a looping audio source */
  const startSource = useCallback((src: SpatialAudioSource) => {
    const ctx = contextRef.current;
    const node = nodesRef.current.get(src.id);
    if (!ctx || !node || !node.buffer || node.source) return;

    const source = ctx.createBufferSource();
    source.buffer = node.buffer;
    source.loop = src.loop;
    source.connect(node.pannerNode);
    source.start();
    node.source = source;
  }, []);

  /** Stop an audio source */
  const stopSource = useCallback((id: string) => {
    const node = nodesRef.current.get(id);
    if (!node?.source) return;
    try {
      node.source.stop();
    } catch {
      // Already stopped
    }
    node.source = null;
  }, []);

  /** Sync active sources to current theme */
  useEffect(() => {
    if (!isInitializedRef.current) return;

    AUDIO_SOURCES.forEach((src) => {
      const shouldPlay = !src.themes || src.themes.includes(currentTheme);
      const node = nodesRef.current.get(src.id);

      if (shouldPlay && node?.buffer && !node.source) {
        startSource(src);
      } else if (!shouldPlay && node?.source) {
        stopSource(src.id);
      }
    });
  }, [currentTheme, startSource, stopSource]);

  /** Sync volume changes */
  useEffect(() => {
    if (!isInitializedRef.current) return;

    AUDIO_SOURCES.forEach((src) => {
      const node = nodesRef.current.get(src.id);
      if (!node) return;

      const categoryVol = audioState.categoryVolumes[src.category] ?? 1;
      const effective = audioState.muted ? 0 : audioState.masterVolume * categoryVol * src.volume;

      node.gainNode.gain.setTargetAtTime(effective, contextRef.current!.currentTime, 0.1);
    });
  }, [audioState]);

  /** Cleanup on unmount */
  useEffect(() => {
    return () => {
      nodesRef.current.forEach((_, id) => stopSource(id));
      contextRef.current?.close();
    };
  }, [stopSource]);

  return { initialize };
}

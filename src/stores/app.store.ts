/**
 * @file Global State Store — Zustand v5
 * Includes ShaderUniformsSlice: centralised uTransition, ambientLight,
 * laptopGlow, starIntensity, nightMode — all driven by GSAP in useThemeTransition.
 * Three.js components subscribe only to the fields they need.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Theme, AudioState, MouseState, QualityLevel, DeviceCapabilities } from '@/types';

// ─── Shader Uniforms Slice ─────────────────────────────────────────────────────

export interface ShaderUniforms {
  transition: number;      // 0→1 drives mix() in every shader
  ambientLight: number;    // AmbientLight intensity (GSAP 3s)
  laptopGlow: number;      // Laptop UnrealBloom intensity (GSAP 2s)
  starIntensity: number;   // Star/firefly alpha (GSAP 5s)
  nightMode: number;       // Palm silhouette + water night tint (GSAP 5s)
}

interface ShaderUniformsSlice {
  shaderUniforms: ShaderUniforms;
  setShaderUniforms: (partial: Partial<ShaderUniforms>) => void;
}

// ─── Other slices ──────────────────────────────────────────────────────────────

interface ThemeSlice {
  currentTheme: Theme;
  prevTheme: Theme;
  isTransitioning: boolean;
  setTheme: (theme: Theme) => void;
  setTransitioning: (state: boolean) => void;
}

interface AudioSlice {
  audio: AudioState;
  setMasterVolume: (volume: number) => void;
  setCategoryVolume: (category: keyof AudioState['categoryVolumes'], volume: number) => void;
  toggleMute: () => void;
}

interface InteractionSlice {
  mouse: MouseState;
  isSceneLoaded: boolean;
  isInteractable: boolean;
  setMouse: (mouse: MouseState) => void;
  setSceneLoaded: (loaded: boolean) => void;
}

interface PerformanceSlice {
  quality: QualityLevel;
  fps: number;
  capabilities: DeviceCapabilities | null;
  setQuality: (quality: QualityLevel) => void;
  setFps: (fps: number) => void;
  setCapabilities: (capabilities: DeviceCapabilities) => void;
}

type AppStore = ThemeSlice & AudioSlice & InteractionSlice & PerformanceSlice & ShaderUniformsSlice;

// ─── Store ─────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppStore>()(
  subscribeWithSelector((set) => ({
    // ── Theme ───────────────────────────────────────────────────────────────
    currentTheme: 'day',
    prevTheme: 'day',
    isTransitioning: false,
    setTheme: (theme) =>
      set((s) => ({ prevTheme: s.currentTheme, currentTheme: theme })),
    setTransitioning: (state) => set({ isTransitioning: state }),

    // ── Shader Uniforms — GSAP proxy writes here each frame ─────────────────
    shaderUniforms: {
      transition: 1,
      ambientLight: 1.2,
      laptopGlow: 0,
      starIntensity: 0,
      nightMode: 0,
    },
    setShaderUniforms: (partial) =>
      set((s) => ({ shaderUniforms: { ...s.shaderUniforms, ...partial } })),

    // ── Audio ───────────────────────────────────────────────────────────────
    audio: {
      masterVolume: 0.8,
      categoryVolumes: { ambient: 0.7, sfx: 0.8, music: 0.6 },
      muted: false,
    },
    setMasterVolume: (volume) =>
      set((s) => ({ audio: { ...s.audio, masterVolume: volume } })),
    setCategoryVolume: (category, volume) =>
      set((s) => ({
        audio: {
          ...s.audio,
          categoryVolumes: { ...s.audio.categoryVolumes, [category]: volume },
        },
      })),
    toggleMute: () =>
      set((s) => ({ audio: { ...s.audio, muted: !s.audio.muted } })),

    // ── Interaction ─────────────────────────────────────────────────────────
    mouse: { x: 0, y: 0, rawX: 0, rawY: 0 },
    isSceneLoaded: false,
    isInteractable: false,
    setMouse: (mouse) => set({ mouse }),
    setSceneLoaded: (loaded) => set({ isSceneLoaded: loaded, isInteractable: loaded }),

    // ── Performance ─────────────────────────────────────────────────────────
    quality: 'high',
    fps: 60,
    capabilities: null,
    setQuality: (quality) => set({ quality }),
    setFps: (fps) => set({ fps }),
    setCapabilities: (capabilities) => set({ capabilities }),
  }))
);

// ─── Selectors ─────────────────────────────────────────────────────────────────

export const selectTheme          = (s: AppStore) => s.currentTheme;
export const selectPrevTheme      = (s: AppStore) => s.prevTheme;
export const selectMouse          = (s: AppStore) => s.mouse;
export const selectAudio          = (s: AppStore) => s.audio;
export const selectQuality        = (s: AppStore) => s.quality;
export const selectSceneLoaded    = (s: AppStore) => s.isSceneLoaded;
export const selectShaderUniforms = (s: AppStore) => s.shaderUniforms;

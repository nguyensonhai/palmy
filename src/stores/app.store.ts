/**
 * @file Global State Store
 * Zustand v5 store for app-wide state management
 * Split into domain slices for scalability
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Theme, AudioState, MouseState, QualityLevel, DeviceCapabilities } from '@/types';

// ─── Slices ───────────────────────────────────────────────────────────────────

interface ThemeSlice {
  currentTheme: Theme;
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

// ─── Combined Store ───────────────────────────────────────────────────────────

type AppStore = ThemeSlice & AudioSlice & InteractionSlice & PerformanceSlice;

export const useAppStore = create<AppStore>()(
  subscribeWithSelector((set) => ({
    // ── Theme ───────────────────────────────────────────────────────────────
    currentTheme: 'day',
    isTransitioning: false,
    setTheme: (theme) => set({ currentTheme: theme }),
    setTransitioning: (state) => set({ isTransitioning: state }),

    // ── Audio ───────────────────────────────────────────────────────────────
    audio: {
      masterVolume: 0.8,
      categoryVolumes: { ambient: 0.7, sfx: 0.8, music: 0.6 },
      muted: false,
    },
    setMasterVolume: (volume) =>
      set((state) => ({ audio: { ...state.audio, masterVolume: volume } })),
    setCategoryVolume: (category, volume) =>
      set((state) => ({
        audio: {
          ...state.audio,
          categoryVolumes: { ...state.audio.categoryVolumes, [category]: volume },
        },
      })),
    toggleMute: () =>
      set((state) => ({ audio: { ...state.audio, muted: !state.audio.muted } })),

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
// Memoized selectors prevent unnecessary re-renders

export const selectTheme = (s: AppStore) => s.currentTheme;
export const selectMouse = (s: AppStore) => s.mouse;
export const selectAudio = (s: AppStore) => s.audio;
export const selectQuality = (s: AppStore) => s.quality;
export const selectSceneLoaded = (s: AppStore) => s.isSceneLoaded;

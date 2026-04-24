/**
 * @file Global type definitions for Palmy - Lofi Balcony
 * @module types
 */

// ─── Scene & Theme ─────────────────────────────────────────────────────────────

export type Theme = 'day' | 'golden-hour' | 'night';

export interface ThemeConfig {
  id: Theme;
  label: string;
  skyGradient: [string, string, string]; // top, mid, bottom
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  timeOfDay: number; // 0-24
}

// ─── Parallax & Camera ─────────────────────────────────────────────────────────

export interface ParallaxLayer {
  id: string;
  depth: number;       // Z-axis position for depth illusion
  parallaxFactor: number; // How much this layer moves relative to cursor
  texturePath: string;
  position: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  blendMode?: 'normal' | 'additive' | 'multiply';
}

export interface CameraConfig {
  fov: number;
  near: number;
  far: number;
  position: [number, number, number];
  target: [number, number, number];
}

// ─── Audio ─────────────────────────────────────────────────────────────────────

export type AudioCategory = 'ambient' | 'sfx' | 'music';

export interface SpatialAudioSource {
  id: string;
  category: AudioCategory;
  src: string;
  position: [number, number, number]; // 3D anchor point
  loop: boolean;
  volume: number;
  rolloffFactor: number;
  refDistance: number;
  maxDistance: number;
  themes?: Theme[]; // Only active in these themes (undefined = all themes)
}

export interface AudioState {
  masterVolume: number;
  categoryVolumes: Record<AudioCategory, number>;
  muted: boolean;
}

// ─── Particles ─────────────────────────────────────────────────────────────────

export type ParticleSystemType = 'fireflies' | 'stars' | 'rain' | 'coffee-steam' | 'dust';

export interface ParticleSystemConfig {
  type: ParticleSystemType;
  count: number;
  position: [number, number, number];
  spread: [number, number, number];
  speed: number;
  size: number;
  color: string;
  opacity: number;
  themes?: Theme[];
}

// ─── Shader Uniforms ──────────────────────────────────────────────────────────

export interface SkyShaderUniforms {
  uTime: number;
  uColorTop: THREE.Color;
  uColorMid: THREE.Color;
  uColorBottom: THREE.Color;
  uSunPosition: THREE.Vector2;
  uStarIntensity: number;
}

export interface WaterShaderUniforms {
  uTime: number;
  uWaterColor: THREE.Color;
  uShininess: number;
  uWaveSpeed: number;
  uWaveAmplitude: number;
  uReflectionColor: THREE.Color;
}

// ─── Texture Atlas ─────────────────────────────────────────────────────────────

export interface AtlasFrame {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  pivotX?: number;
  pivotY?: number;
}

export interface TextureAtlas {
  imagePath: string;
  frameWidth: number;
  frameHeight: number;
  frames: Record<string, AtlasFrame>;
}

// ─── Animation ─────────────────────────────────────────────────────────────────

export interface AnimationClip {
  id: string;
  frames: string[];       // Frame names from atlas
  fps: number;
  loop: boolean;
}

// ─── Performance ───────────────────────────────────────────────────────────────

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export interface PerformanceConfig {
  quality: QualityLevel;
  pixelRatio: number;
  shadowMapSize: number;
  antialias: boolean;
  maxParticles: number;
  enablePostProcessing: boolean;
}

// ─── User Interaction ──────────────────────────────────────────────────────────

export interface MouseState {
  x: number; // Normalized -1 to 1
  y: number; // Normalized -1 to 1
  rawX: number;
  rawY: number;
}

export interface DeviceCapabilities {
  isMobile: boolean;
  isTouch: boolean;
  supportsWebGL2: boolean;
  maxTextureSize: number;
  gpuTier: number; // 0 = low, 1 = medium, 2 = high
}

// ─── Scene Object Registry ────────────────────────────────────────────────────

export interface SceneObject {
  id: string;
  type: 'sprite' | 'mesh' | 'particle-system' | 'light' | 'audio-source';
  layer: ParallaxLayer;
  animationClip?: string;
  interactive?: boolean;
  tooltip?: string;
}

// Re-export three for convenience in type files
import type * as THREE from 'three';
export type { THREE };

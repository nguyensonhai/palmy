# 🌴 Palmy — Lofi Balcony

> An immersive, interactive 2.5D tropical balcony experience built with **Next.js 16** + **Three.js 0.184** + **GLSL shaders**.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.184-white?logo=three.js)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://reactjs.org)

---

## ✨ Features (Upcoming Roadmap)

### 🎨 Visual Engine
- **2.5D Parallax System** — Layered sprites positioned on the Z-axis; mouse/gyro movement drives depth-weighted offsets for a convincing 3D-feel without geometry complexity.
- **GLSL Sky Shader** — Smooth 3-stop gradient with animated sun/moon disc, glow halo, and pseudo-random twinkling stars. All driven by `uTime` uniform.
- **GLSL Water Shader** — Vertex-displaced wave mesh with shimmer UV distortion, foam crest highlights, and theme-aware reflection color blending.
- **Day / Golden-Hour / Night Themes** — GSAP-animated crossfade between time-of-day presets, each tuning sky gradient, ambient intensity, fog, and particle visibility.
- **Palm Leaf Wind Animation** — Atlas-based sprite animation (8 frames @ 12 fps) driven by a swaying wind simulation.

### 🎵 Spatial Audio
- **Web Audio API PannerNode** — Each sound source (ocean waves, birds, crickets, wind) is anchored to a 3D scene position and falls off with inverse distance.
- **Theme-Aware Audio** — Morning birds active only on `day` theme; crickets emerge at `night`; ocean is always present.
- **Category Volume Mixer** — Independent sliders for `ambient`, `sfx`, and `music` tracks with soft gain ramping (no clicks/pops).

### ✨ Particle Systems
| System | Count | Theme |
|---|---|---|
| Fireflies | 60 | Night |
| Stars | 300 | Night |
| Coffee Steam | 20 | All |
| Dust Motes | 40 | Day / Golden-Hour |
| Rain (upcoming) | 500 | All |

- All systems use GPU `THREE.Points` with `AdditiveBlending` for zero-cost alpha compositing.

### ⚡ Performance
- **Texture Atlasing** — All environment sprites packed into a single 4096×4096 atlas. One draw call per atlas.
- **GPU Tier Detection** — Auto-selects `low / medium / high / ultra` quality preset based on WebGL2 support and max texture size.
- **Adaptive DPR** — `@react-three/drei` `AdaptiveDpr` drops pixel ratio when FPS falls below threshold.
- **Dynamic Import** — Three.js Canvas is excluded from SSR, keeping TTFB fast.
- **PerformanceMonitor** — R3F built-in monitor auto-adjusts quality during runtime.

### 🖱️ Interactivity
- **Mouse / Touch / Gyroscope** — Unified input normalized to `-1..1` with RAF-smoothed lerp for butter-smooth parallax response.
- **Clickable Props** — Coffee cup, cat (future), lamp, and plants emit sfx and micro-animations on click.
- **Lofi Radio** — Embedded audio player with track list and visualizer bars (upcoming).

---

## 🗂️ Source Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout + SEO metadata
│   ├── page.tsx            # Home page entry point
│   └── globals.css         # Global design system tokens + reset
│
├── config/                 # Static configuration (no logic)
│   ├── scene.config.ts     # Parallax layers, camera, parallax strength
│   ├── theme.config.ts     # Day/golden-hour/night visual parameters
│   ├── audio.config.ts     # Spatial audio source definitions
│   ├── particles.config.ts # Particle system presets
│   └── performance.config.ts # GPU quality presets
│
├── features/               # Domain-driven feature modules
│   ├── balcony/
│   │   ├── components/     # Three.js scene components (SkyMesh, WaterMesh, etc.)
│   │   ├── shaders/        # GLSL shader strings (sky, water, palm)
│   │   └── hooks/          # useParallax, useThemeTransition
│   ├── audio/
│   │   └── useAudioEngine.ts  # Web Audio API spatial engine
│   └── particles/          # (upcoming) Particle system manager
│
├── components/             # Shared UI components
│   ├── layout/
│   │   └── HUD/            # Floating overlay (brand, theme switcher, audio)
│   └── ui/
│       ├── ThemeSwitcher/  # Pill-style theme selector
│       ├── AudioControls/  # Mute + volume slider
│       └── FpsCounter/     # Dev-only performance readout
│
├── stores/
│   └── app.store.ts        # Zustand v5 global state (theme, audio, mouse, quality)
│
├── hooks/
│   └── useDeviceCapabilities.ts  # GPU tier detection + quality init
│
├── lib/
│   ├── three/
│   │   └── useTextureAtlas.ts  # Atlas loader + UV frame mapper + cache
│   └── animation/          # (upcoming) Sprite animation system
│
└── types/
    └── index.ts            # Global TypeScript interfaces and types

public/
├── textures/
│   ├── atlas/              # environment-atlas.png, sprites-atlas.png
│   ├── environment/        # Individual env layers (fallback)
│   └── sprites/            # Individual sprite sheets
├── sounds/
│   ├── ambient/            # ocean-waves, birds, crickets, wind
│   └── sfx/                # coffee-stir, click, etc.
└── fonts/                  # Self-hosted fonts (optional)
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint
npm run lint
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🛠️ Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| Next.js | 16 | App framework, SSR, routing |
| React | 19 | UI component tree |
| Three.js | 0.184 | 3D scene, shaders, geometry |
| @react-three/fiber | 9 | React renderer for Three.js |
| @react-three/drei | 10 | Camera, loaders, performance helpers |
| Zustand | 5 | Global state management |
| GSAP | 3 | Theme transition animations |
| TypeScript | 5 | Type safety |

---

## 📐 Architecture Decisions

- **Feature-first folder structure** — Each feature (`balcony`, `audio`, `particles`) owns its components, hooks, and shaders. No god-modules.
- **Config-driven scene** — All scene layers, audio sources, and particle systems are declared as pure data objects in `src/config/`. Changing the scene requires zero component edits.
- **Shader co-location** — GLSL is stored as TypeScript template literals next to the component that uses them, keeping shader ↔ uniform contracts obvious.
- **Zustand slice pattern** — Store is organized into domain slices (ThemeSlice, AudioSlice, etc.) within a single `create()` call to avoid provider nesting while preserving logical separation.
- **No CSS-in-JS** — Vanilla CSS Modules for component styles + global tokens. Zero runtime overhead, full browser DevTools support.

---

*Built with 🌴 and good vibes.*

# sontology

Ontological representation of sonic media

#### Installation
```
brew install node
brew install pnpm
```

#### To run
````
cd apps/web/
pnpm dlx vite
````

## Directory Structure

This project is organized as a **monorepo** (using `pnpm` workspaces) to keep pure timing logic, audio synthesis, visual rendering, and the user interface cleanly separated.

```text
my-audio-app/
├── packages/
│   ├── core/          # Pure TS: timing, event data structures, math
│   ├── audio/         # Web Audio API engine & lookahead scheduler
│   └── visuals/       # Canvas/WebGL renderers reading from core + audio time
├── apps/
│   └── web/           # HTML/Vite app wiring the packages together
└── package.json       # Workspace configuration and root scripts
```

## Package Breakdown

### `packages/core/`
**Purpose:** The brain of the engine.
* Contains pure JavaScript/TypeScript with **zero audio or DOM dependencies**.
* Defines abstract event data structures (e.g., start time, duration, frequency, amplitude, custom parameters).
* Handles mathematical transformations, sequencing, and timeline calculations.
* Because it is decoupled from the browser, this package can eventually be reused with Node.js (for offline WAV rendering), MIDI output, or automated testing without modification.

### `packages/audio/`
**Purpose:** Sound generation and precise scheduling.
* Consumes the abstract events produced by `core`.
* Manages the browser's `AudioContext`, oscillators, filters, sample buffers, and custom `AudioWorklet` nodes.
* Implements a **lookahead scheduler** that queries `core` every ~25–50ms and schedules upcoming events using the hardware-accurate `audioContext.currentTime`.

### `packages/visuals/`
**Purpose:** Real-time graphical feedback.
* Reads the same event stream from `core` and the current playback timestamp from `audio`.
* Runs an independent `requestAnimationFrame` loop to draw waveforms, timelines, scopes, or reactive visuals onto an HTML5 `<canvas>` (2D) or WebGL context.
* Never triggers audio events directly, ensuring UI frame drops never interrupt audio playback.

### `apps/web/`
**Purpose:** The browser application shell.
* Built with HTML, CSS, and Vite.
* Imports `core`, `audio`, and `visuals` and wires them together.
* Hosts user controls (play/stop, tempo, parameter sliders, or a code editor) and mounts the `<canvas>` element.

### `package.json`
**Purpose:** Root workspace configuration.
* Defines workspace links so `apps/web` and the packages can import each other seamlessly during development.
* Holds shared developer tooling (TypeScript compiler config, linters, test runners, and build scripts).

## Architectural Principles

1. **Separate "What/When" from "How it Sounds":** `core` decides *what* happens and *when*; `audio` decides *how* it sounds.
2. **Single Source of Truth for Time:** Both `audio` and `visuals` synchronize against `audioContext.currentTime` rather than `setInterval` or `Date.now()`.
3. **Node.js is for Tooling, the Browser is for Runtime:** Node.js powers the build pipeline (Vite, TypeScript, package management), while the actual audio and visual rendering run natively in the user's browser.

## Getting Started

1. Install dependencies from the repository root:
   ```bash
   pnpm install
   ```
2. Start the development server for the web app:
   ```bash
   pnpm --filter web dev
   ```

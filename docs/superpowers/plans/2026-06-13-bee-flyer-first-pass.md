# Bee Flyer First Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the controller-first Bee Flyer first pass: a runnable React/R3F browser game foundation with free-flight bee movement, backyard macro-world blockout, pollen collection, hover delivery, scoring, soft collision spills, minimal HUD, and controller setup.

**Architecture:** Keep simulation, input, rendering, and DOM UI separated. `src/game` owns serializable gameplay state and pure update logic, `src/input` converts keyboard/gamepad signals into actions, `src/scene` renders the R3F world from state, and `src/ui` renders HUD/menus/controller setup in DOM.

**Tech Stack:** TypeScript, Vite, React, React Three Fiber, Three.js, Drei, Vitest, Testing Library, Playwright.

---

## Source Map

- Create `package.json`: scripts and dependencies.
- Create `index.html`: Vite mount point.
- Create `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.setup.ts`, `playwright.config.ts`: TypeScript, test, and browser-test configuration.
- Create `src/main.tsx`: React entrypoint.
- Create `src/App.tsx`: app shell and scene/UI composition.
- Create `src/game/types.ts`: core gameplay types and action contracts.
- Create `src/game/constants.ts`: tunable simulation constants.
- Create `src/game/level.ts`: first backyard level data.
- Create `src/game/math.ts`: small vector helpers for pure simulation.
- Create `src/game/simulation.ts`: state creation and fixed-step gameplay update.
- Create `src/input/keyboard.ts`: keyboard-to-action state.
- Create `src/input/gamepad.ts`: Gamepad API polling and controller status.
- Create `src/input/useInput.ts`: React hook combining keyboard and gamepad actions into a mutable action ref.
- Create `src/scene/GameCanvas.tsx`: R3F canvas root.
- Create `src/scene/GameScene.tsx`: scene composition and frame loop bridge.
- Create `src/scene/BackyardBlockout.tsx`: pool, patio, deck, pergola, furniture, fence, shrubs, pots, shed, and obstacle visuals.
- Create `src/scene/Bee.tsx`: placeholder bee renderer and wing motion.
- Create `src/scene/Collectibles.tsx`: pollen and flower renderers.
- Create `src/scene/CameraRig.tsx`: third-person camera follow.
- Create `src/scene/DebugScene.tsx`: optional debug overlays.
- Create `src/ui/Hud.tsx`: pollen chip, score chip, contextual prompt, pollen-sense heat map.
- Create `src/ui/Menus.tsx`: start, pause, and options surfaces.
- Create `src/ui/ControllerSetup.tsx`: controller status, live inputs, 8BitDo setup guidance.
- Create `src/styles.css`: global layout, HUD, and menu styling.
- Create `src/game/*.test.ts`, `src/input/*.test.ts`, `src/ui/*.test.tsx`: focused unit/component coverage.
- Create `e2e/smoke.spec.ts`: browser smoke coverage for first load and menu/controller setup surfaces.

## Task 1: Scaffold The Vite/React/R3F Project

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `vitest.setup.ts`
- Create: `playwright.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/smoke.test.tsx`

- [ ] **Step 1: Create the project configuration files**

`package.json`:

```json
{
  "name": "bee-flyer",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "lint": "tsc -b --pretty false"
  },
  "dependencies": {
    "@react-three/drei": "^10.0.0",
    "@react-three/fiber": "^9.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "three": "^0.177.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.52.0",
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/three": "^0.177.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.8.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}
```

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bee Flyer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src", "e2e", "vite.config.ts", "vitest.setup.ts", "playwright.config.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

`tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "playwright.config.ts"]
}
```

`vite.config.ts`:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    globals: true,
  },
})
```

`vitest.setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

`playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  webServer: {
    command: 'npm run dev -- --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
```

- [ ] **Step 2: Create the first app shell files**

`src/main.tsx`:

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

`src/App.tsx`:

```tsx
export function App() {
  return (
    <main className="app-shell">
      <section className="placeholder-stage" aria-label="Bee Flyer game stage">
        <h1>Bee Flyer</h1>
        <p>Controller-first backyard flight prototype.</p>
      </section>
    </main>
  )
}
```

`src/styles.css`:

```css
:root {
  color-scheme: dark;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  --ui-ink: #f8f2dc;
  --ui-muted: rgba(248, 242, 220, 0.72);
  --ui-panel: rgba(21, 28, 22, 0.72);
  --ui-panel-strong: rgba(17, 23, 18, 0.88);
  --ui-gold: #f4c84a;
  --ui-leaf: #6fae72;
  --ui-brick: #a96145;
  --ui-water: #2aa7b8;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: #101811;
  color: var(--ui-ink);
}

button {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  overflow: hidden;
}

.placeholder-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  text-align: center;
  background:
    radial-gradient(circle at 62% 24%, rgba(244, 200, 74, 0.28), transparent 18rem),
    linear-gradient(180deg, #1f3327 0%, #101811 100%);
}

.placeholder-stage h1 {
  margin: 0;
  font-size: clamp(3rem, 10vw, 8rem);
}

.placeholder-stage p {
  color: var(--ui-muted);
}
```

- [ ] **Step 3: Add the first smoke test**

`src/test/smoke.test.tsx`:

```ts
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from '../App'

describe('App', () => {
  it('renders the Bee Flyer shell', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Bee Flyer' })).toBeInTheDocument()
    expect(screen.getByLabelText('Bee Flyer game stage')).toBeInTheDocument()
  })
})
```

- [ ] **Step 4: Install dependencies**

Run:

```bash
npm install
```

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 5: Run initial verification**

Run:

```bash
npm run test
npm run build
```

Expected: Vitest passes the smoke test and Vite builds successfully.

- [ ] **Step 6: Commit the scaffold**

```bash
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts vitest.setup.ts playwright.config.ts src
git commit -m "chore: scaffold Bee Flyer app"
```

## Task 2: Build Pure Game State And Simulation

**Files:**
- Create: `src/game/types.ts`
- Create: `src/game/constants.ts`
- Create: `src/game/math.ts`
- Create: `src/game/level.ts`
- Create: `src/game/simulation.ts`
- Create: `src/game/simulation.test.ts`

- [ ] **Step 1: Write failing simulation tests**

`src/game/simulation.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createInitialGameState, updateGame } from './simulation'

describe('game simulation', () => {
  it('starts with controller-first free-flight defaults', () => {
    const state = createInitialGameState()

    expect(state.bee.carriedPollen).toBe(0)
    expect(state.bee.capacity).toBe(5)
    expect(state.score).toBe(0)
    expect(state.flow).toBe('start')
    expect(state.level.flowers).toHaveLength(4)
  })

  it('moves the bee with camera-relative input and ascent', () => {
    const state = { ...createInitialGameState(), flow: 'playing' as const }
    const next = updateGame(state, {
      dt: 0.25,
      actions: {
        move: { x: 1, y: 1 },
        ascend: true,
        descend: false,
        pause: false,
        confirm: false,
        back: false,
        reset: false,
      },
    })

    expect(next.bee.position.x).toBeGreaterThan(state.bee.position.x)
    expect(next.bee.position.z).toBeLessThan(state.bee.position.z)
    expect(next.bee.position.y).toBeGreaterThan(state.bee.position.y)
  })

  it('collects pollen up to capacity', () => {
    const state = createInitialGameState()
    const pollen = state.level.pollen[0]
    const nearPollen = {
      ...state,
      flow: 'playing' as const,
      bee: {
        ...state.bee,
        position: { ...pollen.position },
        carriedPollen: 4,
      },
    }

    const next = updateGame(nearPollen, {
      dt: 0.016,
      actions: {
        move: { x: 0, y: 0 },
        ascend: false,
        descend: false,
        pause: false,
        confirm: false,
        back: false,
        reset: false,
      },
    })

    expect(next.bee.carriedPollen).toBe(5)
    expect(next.level.pollen[0].collected).toBe(true)
  })

  it('fills delivery progress and scores when hovering near a flower', () => {
    const state = createInitialGameState()
    const flower = state.level.flowers[0]
    let next = {
      ...state,
      flow: 'playing' as const,
      bee: {
        ...state.bee,
        position: { ...flower.position },
        carriedPollen: flower.requiredPollen,
      },
    }

    for (let i = 0; i < 80; i += 1) {
      next = updateGame(next, {
        dt: 0.016,
        actions: {
          move: { x: 0, y: 0 },
          ascend: false,
          descend: false,
          pause: false,
          confirm: false,
          back: false,
          reset: false,
        },
      })
    }

    expect(next.level.flowers[0].deliveredPollen).toBe(flower.requiredPollen)
    expect(next.level.flowers[0].completed).toBe(true)
    expect(next.score).toBe(flower.score)
    expect(next.bee.carriedPollen).toBe(0)
  })

  it('spills pollen and records collision feedback when hitting an obstacle', () => {
    const state = createInitialGameState()
    const obstacle = state.level.obstacles[0]
    const colliding = {
      ...state,
      flow: 'playing' as const,
      bee: {
        ...state.bee,
        position: { ...obstacle.position },
        carriedPollen: 3,
      },
    }

    const next = updateGame(colliding, {
      dt: 0.016,
      actions: {
        move: { x: 0, y: 0 },
        ascend: false,
        descend: false,
        pause: false,
        confirm: false,
        back: false,
        reset: false,
      },
    })

    expect(next.bee.carriedPollen).toBe(2)
    expect(next.lastEvent?.type).toBe('collision-spill')
  })
})
```

- [ ] **Step 2: Run tests to verify failure**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: FAIL because `src/game/simulation.ts` and related files do not exist.

- [ ] **Step 3: Implement core types**

`src/game/types.ts`:

```ts
export type Vec3 = {
  x: number
  y: number
  z: number
}

export type MoveAction = {
  x: number
  y: number
}

export type InputActions = {
  move: MoveAction
  ascend: boolean
  descend: boolean
  pause: boolean
  confirm: boolean
  back: boolean
  reset: boolean
}

export type GameFlow = 'start' | 'playing' | 'paused' | 'controller-setup'

export type BeeState = {
  position: Vec3
  velocity: Vec3
  carriedPollen: number
  capacity: number
  collisionCooldown: number
}

export type PollenCluster = {
  id: string
  position: Vec3
  radius: number
  value: number
  collected: boolean
}

export type FlowerTier = 1 | 2 | 3

export type FlowerTarget = {
  id: string
  species: string
  tier: FlowerTier
  position: Vec3
  radius: number
  requiredPollen: number
  deliveredPollen: number
  deliveryProgress: number
  score: number
  completed: boolean
}

export type Obstacle = {
  id: string
  label: string
  position: Vec3
  halfExtents: Vec3
}

export type BackyardLevel = {
  bounds: {
    min: Vec3
    max: Vec3
  }
  pollen: PollenCluster[]
  flowers: FlowerTarget[]
  obstacles: Obstacle[]
}

export type GameEvent =
  | { type: 'pollen-collected'; pollenId: string; amount: number }
  | { type: 'flower-completed'; flowerId: string; score: number }
  | { type: 'collision-spill'; obstacleId: string; spilled: number }

export type GameState = {
  flow: GameFlow
  bee: BeeState
  level: BackyardLevel
  score: number
  lastEvent: GameEvent | null
}

export type GameUpdateInput = {
  dt: number
  actions: InputActions
}
```

- [ ] **Step 4: Implement constants, math, and level data**

`src/game/constants.ts`:

```ts
export const BEE_CAPACITY = 5
export const BEE_START_POSITION = { x: -7, y: 2.4, z: 6 }
export const BEE_MAX_SPEED = 8
export const BEE_ACCELERATION = 24
export const BEE_DRAG = 10
export const BEE_ASCEND_SPEED = 3.8
export const BEE_DESCEND_SPEED = 3.2
export const BEE_MIN_ALTITUDE = 0.8
export const BEE_MAX_ALTITUDE = 7.5
export const POLLEN_PICKUP_RADIUS = 0.75
export const DELIVERY_SECONDS = 1
export const COLLISION_COOLDOWN_SECONDS = 0.75
export const COLLISION_SPILL_AMOUNT = 1
```

`src/game/math.ts`:

```ts
import type { Vec3 } from './types'

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function scale(v: Vec3, scalar: number): Vec3 {
  return { x: v.x * scalar, y: v.y * scalar, z: v.z * scalar }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampVec3(v: Vec3, min: Vec3, max: Vec3): Vec3 {
  return {
    x: clamp(v.x, min.x, max.x),
    y: clamp(v.y, min.y, max.y),
    z: clamp(v.z, min.z, max.z),
  }
}

export function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}

export function length2(x: number, y: number): number {
  return Math.hypot(x, y)
}

export function normalizeMove(x: number, y: number): { x: number; y: number } {
  const magnitude = length2(x, y)
  if (magnitude <= 1) return { x, y }
  return { x: x / magnitude, y: y / magnitude }
}

export function insideAabb(point: Vec3, center: Vec3, halfExtents: Vec3): boolean {
  return (
    Math.abs(point.x - center.x) <= halfExtents.x &&
    Math.abs(point.y - center.y) <= halfExtents.y &&
    Math.abs(point.z - center.z) <= halfExtents.z
  )
}
```

`src/game/level.ts`:

```ts
import type { BackyardLevel } from './types'

export const backyardLevel: BackyardLevel = {
  bounds: {
    min: { x: -14, y: 0.8, z: -10 },
    max: { x: 14, y: 7.5, z: 12 },
  },
  pollen: [
    { id: 'pollen-pool-shrub', position: { x: -9, y: 2.2, z: -4 }, radius: 0.75, value: 1, collected: false },
    { id: 'pollen-patio-pot', position: { x: 8, y: 2.1, z: 6 }, radius: 0.75, value: 1, collected: false },
    { id: 'pollen-pergola-vine', position: { x: 3, y: 4.2, z: 8 }, radius: 0.75, value: 1, collected: false },
    { id: 'pollen-deck-planter', position: { x: 10, y: 2.6, z: -2 }, radius: 0.75, value: 1, collected: false },
    { id: 'pollen-shed-bed', position: { x: -4, y: 2.4, z: -8 }, radius: 0.75, value: 1, collected: false },
  ],
  flowers: [
    {
      id: 'flower-poppy',
      species: 'California poppy',
      tier: 1,
      position: { x: -10, y: 1.5, z: 8 },
      radius: 1.1,
      requiredPollen: 1,
      deliveredPollen: 0,
      deliveryProgress: 0,
      score: 100,
      completed: false,
    },
    {
      id: 'flower-sage',
      species: 'Hummingbird sage',
      tier: 2,
      position: { x: 11, y: 1.7, z: 4 },
      radius: 1.2,
      requiredPollen: 2,
      deliveredPollen: 0,
      deliveryProgress: 0,
      score: 250,
      completed: false,
    },
    {
      id: 'flower-buckwheat',
      species: 'California buckwheat',
      tier: 3,
      position: { x: -8, y: 1.8, z: -7 },
      radius: 1.35,
      requiredPollen: 3,
      deliveredPollen: 0,
      deliveryProgress: 0,
      score: 450,
      completed: false,
    },
    {
      id: 'flower-lupine',
      species: 'Silver bush lupine',
      tier: 2,
      position: { x: 6, y: 1.9, z: -7 },
      radius: 1.2,
      requiredPollen: 2,
      deliveredPollen: 0,
      deliveryProgress: 0,
      score: 250,
      completed: false,
    },
  ],
  obstacles: [
    { id: 'pool-water', label: 'Pool water', position: { x: -1, y: 0.7, z: -1 }, halfExtents: { x: 7.5, y: 0.5, z: 3.2 } },
    { id: 'pergola-post-left', label: 'Pergola post', position: { x: 8, y: 2.6, z: 7 }, halfExtents: { x: 0.35, y: 2.6, z: 0.35 } },
    { id: 'pergola-post-right', label: 'Pergola post', position: { x: 3, y: 2.6, z: 7 }, halfExtents: { x: 0.35, y: 2.6, z: 0.35 } },
    { id: 'patio-chair', label: 'Patio chair', position: { x: 6, y: 1.2, z: 3 }, halfExtents: { x: 1.1, y: 1.2, z: 1 } },
    { id: 'deck-rail', label: 'Deck rail', position: { x: 12, y: 1.5, z: 0 }, halfExtents: { x: 0.4, y: 1.5, z: 4.5 } },
  ],
}
```

- [ ] **Step 5: Implement pure simulation**

`src/game/simulation.ts`:

```ts
import {
  BEE_ACCELERATION,
  BEE_ASCEND_SPEED,
  BEE_CAPACITY,
  BEE_DESCEND_SPEED,
  BEE_DRAG,
  BEE_MAX_ALTITUDE,
  BEE_MAX_SPEED,
  BEE_MIN_ALTITUDE,
  BEE_START_POSITION,
  COLLISION_COOLDOWN_SECONDS,
  COLLISION_SPILL_AMOUNT,
  DELIVERY_SECONDS,
} from './constants'
import { backyardLevel } from './level'
import { add, clamp, clampVec3, distance, insideAabb, normalizeMove, scale } from './math'
import type { BackyardLevel, GameEvent, GameState, GameUpdateInput } from './types'

function cloneLevel(level: BackyardLevel): BackyardLevel {
  return {
    bounds: {
      min: { ...level.bounds.min },
      max: { ...level.bounds.max },
    },
    pollen: level.pollen.map((pollen) => ({ ...pollen, position: { ...pollen.position } })),
    flowers: level.flowers.map((flower) => ({ ...flower, position: { ...flower.position } })),
    obstacles: level.obstacles.map((obstacle) => ({
      ...obstacle,
      position: { ...obstacle.position },
      halfExtents: { ...obstacle.halfExtents },
    })),
  }
}

export function createInitialGameState(): GameState {
  return {
    flow: 'start',
    bee: {
      position: { ...BEE_START_POSITION },
      velocity: { x: 0, y: 0, z: 0 },
      carriedPollen: 0,
      capacity: BEE_CAPACITY,
      collisionCooldown: 0,
    },
    level: cloneLevel(backyardLevel),
    score: 0,
    lastEvent: null,
  }
}

export function startGame(state: GameState): GameState {
  return { ...state, flow: 'playing' }
}

export function setPaused(state: GameState, paused: boolean): GameState {
  return { ...state, flow: paused ? 'paused' : 'playing' }
}

export function updateGame(state: GameState, input: GameUpdateInput): GameState {
  if (input.actions.reset) return createInitialGameState()
  if (input.actions.pause) return setPaused(state, state.flow !== 'paused')
  if (state.flow !== 'playing') return state

  const dt = Math.min(input.dt, 0.05)
  const move = normalizeMove(input.actions.move.x, input.actions.move.y)
  const desiredVelocity = {
    x: move.x * BEE_MAX_SPEED,
    y: input.actions.ascend ? BEE_ASCEND_SPEED : input.actions.descend ? -BEE_DESCEND_SPEED : 0,
    z: -move.y * BEE_MAX_SPEED,
  }
  const blend = clamp(dt * BEE_ACCELERATION, 0, 1)
  const drag = clamp(1 - dt * BEE_DRAG, 0, 1)
  const velocity = {
    x: state.bee.velocity.x * drag + desiredVelocity.x * blend,
    y: state.bee.velocity.y * drag + desiredVelocity.y * blend,
    z: state.bee.velocity.z * drag + desiredVelocity.z * blend,
  }

  let bee = {
    ...state.bee,
    velocity,
    position: clampVec3(add(state.bee.position, scale(velocity, dt)), state.level.bounds.min, {
      ...state.level.bounds.max,
      y: Math.min(state.level.bounds.max.y, BEE_MAX_ALTITUDE),
    }),
    collisionCooldown: Math.max(0, state.bee.collisionCooldown - dt),
  }
  bee.position.y = clamp(bee.position.y, BEE_MIN_ALTITUDE, BEE_MAX_ALTITUDE)

  let level = state.level
  let score = state.score
  let lastEvent: GameEvent | null = null

  const hit = level.obstacles.find((obstacle) => insideAabb(bee.position, obstacle.position, obstacle.halfExtents))
  if (hit && bee.collisionCooldown <= 0) {
    const spilled = Math.min(COLLISION_SPILL_AMOUNT, bee.carriedPollen)
    bee = {
      ...bee,
      carriedPollen: bee.carriedPollen - spilled,
      collisionCooldown: COLLISION_COOLDOWN_SECONDS,
      velocity: scale(bee.velocity, -0.28),
      position: add(bee.position, { x: 0, y: 0.25, z: 0.35 }),
    }
    lastEvent = { type: 'collision-spill', obstacleId: hit.id, spilled }
  }

  const pollenIndex = level.pollen.findIndex(
    (pollen) => !pollen.collected && distance(bee.position, pollen.position) <= pollen.radius,
  )
  if (pollenIndex >= 0 && bee.carriedPollen < bee.capacity) {
    const pollen = level.pollen[pollenIndex]
    level = {
      ...level,
      pollen: level.pollen.map((item, index) => (index === pollenIndex ? { ...item, collected: true } : item)),
    }
    const amount = Math.min(pollen.value, bee.capacity - bee.carriedPollen)
    bee = { ...bee, carriedPollen: bee.carriedPollen + amount }
    lastEvent = { type: 'pollen-collected', pollenId: pollen.id, amount }
  }

  const flowerIndex = level.flowers.findIndex(
    (flower) => !flower.completed && bee.carriedPollen > 0 && distance(bee.position, flower.position) <= flower.radius,
  )
  if (flowerIndex >= 0) {
    const flower = level.flowers[flowerIndex]
    const nextProgress = clamp(flower.deliveryProgress + dt / DELIVERY_SECONDS, 0, 1)
    const shouldDeliver = nextProgress >= 1
    const delivered = shouldDeliver ? Math.min(bee.carriedPollen, flower.requiredPollen - flower.deliveredPollen) : 0
    const deliveredPollen = flower.deliveredPollen + delivered
    const completed = deliveredPollen >= flower.requiredPollen
    if (delivered > 0) {
      bee = { ...bee, carriedPollen: bee.carriedPollen - delivered }
    }
    if (completed && !flower.completed) {
      score += flower.score
      lastEvent = { type: 'flower-completed', flowerId: flower.id, score: flower.score }
    }
    level = {
      ...level,
      flowers: level.flowers.map((item, index) =>
        index === flowerIndex
          ? {
              ...item,
              deliveryProgress: shouldDeliver ? 0 : nextProgress,
              deliveredPollen,
              completed,
            }
          : { ...item, deliveryProgress: 0 },
      ),
    }
  } else {
    level = {
      ...level,
      flowers: level.flowers.map((flower) =>
        flower.deliveryProgress === 0 ? flower : { ...flower, deliveryProgress: 0 },
      ),
    }
  }

  return { ...state, bee, level, score, lastEvent }
}
```

- [ ] **Step 6: Run tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts
npm run build
```

Expected: simulation tests pass and build succeeds.

- [ ] **Step 7: Commit simulation foundation**

```bash
git add src/game
git commit -m "feat: add Bee Flyer simulation foundation"
```

## Task 3: Add Controller-First Input Mapping

**Files:**
- Create: `src/input/keyboard.ts`
- Create: `src/input/gamepad.ts`
- Create: `src/input/useInput.ts`
- Create: `src/input/input.test.ts`

- [ ] **Step 1: Write failing input tests**

`src/input/input.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createEmptyActions, keyboardReducer } from './keyboard'
import { applyDeadzone, mapStandardGamepad } from './gamepad'

describe('input mapping', () => {
  it('maps keyboard flight keys to actions', () => {
    let actions = createEmptyActions()
    actions = keyboardReducer(actions, { code: 'KeyW', pressed: true })
    actions = keyboardReducer(actions, { code: 'KeyD', pressed: true })
    actions = keyboardReducer(actions, { code: 'Space', pressed: true })

    expect(actions.move).toEqual({ x: 1, y: 1 })
    expect(actions.ascend).toBe(true)
  })

  it('applies stick deadzone', () => {
    expect(applyDeadzone(0.05)).toBe(0)
    expect(applyDeadzone(0.5)).toBeGreaterThan(0.3)
    expect(applyDeadzone(-0.5)).toBeLessThan(-0.3)
  })

  it('maps a standard gamepad to flight actions', () => {
    const gamepad = {
      id: '8BitDo SN30 Pro',
      index: 0,
      connected: true,
      mapping: 'standard',
      axes: [0.75, -0.5, 0, 0],
      buttons: Array.from({ length: 17 }, (_, index) => ({
        pressed: index === 7,
        touched: index === 7,
        value: index === 7 ? 1 : 0,
      })),
      timestamp: 1,
      vibrationActuator: null,
    } as unknown as Gamepad

    const mapped = mapStandardGamepad(gamepad)

    expect(mapped.actions.move.x).toBeGreaterThan(0.5)
    expect(mapped.actions.move.y).toBeGreaterThan(0.3)
    expect(mapped.actions.ascend).toBe(true)
    expect(mapped.status.id).toContain('8BitDo')
  })
})
```

- [ ] **Step 2: Run tests to verify failure**

Run:

```bash
npm run test -- src/input/input.test.ts
```

Expected: FAIL because input files do not exist.

- [ ] **Step 3: Implement keyboard mapping**

`src/input/keyboard.ts`:

```ts
import type { InputActions } from '../game/types'

export type KeyboardEventLike = {
  code: string
  pressed: boolean
}

export function createEmptyActions(): InputActions {
  return {
    move: { x: 0, y: 0 },
    ascend: false,
    descend: false,
    pause: false,
    confirm: false,
    back: false,
    reset: false,
  }
}

function clampAxis(value: number): number {
  return Math.max(-1, Math.min(1, value))
}

export function keyboardReducer(actions: InputActions, event: KeyboardEventLike): InputActions {
  const delta = event.pressed ? 1 : -1
  switch (event.code) {
    case 'KeyW':
    case 'ArrowUp':
      return { ...actions, move: { ...actions.move, y: clampAxis(actions.move.y + delta) } }
    case 'KeyS':
    case 'ArrowDown':
      return { ...actions, move: { ...actions.move, y: clampAxis(actions.move.y - delta) } }
    case 'KeyA':
    case 'ArrowLeft':
      return { ...actions, move: { ...actions.move, x: clampAxis(actions.move.x - delta) } }
    case 'KeyD':
    case 'ArrowRight':
      return { ...actions, move: { ...actions.move, x: clampAxis(actions.move.x + delta) } }
    case 'Space':
      return { ...actions, ascend: event.pressed }
    case 'ShiftLeft':
    case 'ShiftRight':
    case 'ControlLeft':
    case 'ControlRight':
      return { ...actions, descend: event.pressed }
    case 'Escape':
      return { ...actions, pause: event.pressed }
    case 'Enter':
      return { ...actions, confirm: event.pressed }
    case 'Backspace':
      return { ...actions, back: event.pressed }
    case 'KeyR':
      return { ...actions, reset: event.pressed }
    default:
      return actions
  }
}
```

- [ ] **Step 4: Implement gamepad mapping**

`src/input/gamepad.ts`:

```ts
import type { InputActions } from '../game/types'
import { createEmptyActions } from './keyboard'

export type ControllerStatus = {
  connected: boolean
  id: string
  mapping: string
  index: number
  axes: number[]
  buttons: number[]
}

export type GamepadMappingResult = {
  actions: InputActions
  status: ControllerStatus
}

const DEADZONE = 0.18

export function applyDeadzone(value: number): number {
  const abs = Math.abs(value)
  if (abs < DEADZONE) return 0
  const normalized = (abs - DEADZONE) / (1 - DEADZONE)
  return Math.sign(value) * Math.min(1, normalized)
}

export function emptyControllerStatus(): ControllerStatus {
  return {
    connected: false,
    id: 'No controller detected',
    mapping: '',
    index: -1,
    axes: [],
    buttons: [],
  }
}

export function mapStandardGamepad(gamepad: Gamepad): GamepadMappingResult {
  const actions = createEmptyActions()
  actions.move = {
    x: applyDeadzone(gamepad.axes[0] ?? 0),
    y: applyDeadzone(-(gamepad.axes[1] ?? 0)),
  }
  actions.ascend = Boolean(gamepad.buttons[7]?.pressed || (gamepad.buttons[7]?.value ?? 0) > 0.5)
  actions.descend = Boolean(gamepad.buttons[6]?.pressed || (gamepad.buttons[6]?.value ?? 0) > 0.5)
  actions.pause = Boolean(gamepad.buttons[9]?.pressed)
  actions.confirm = Boolean(gamepad.buttons[0]?.pressed)
  actions.back = Boolean(gamepad.buttons[1]?.pressed)

  return {
    actions,
    status: {
      connected: gamepad.connected,
      id: gamepad.id,
      mapping: gamepad.mapping,
      index: gamepad.index,
      axes: Array.from(gamepad.axes),
      buttons: Array.from(gamepad.buttons, (button) => button.value),
    },
  }
}

export function pollFirstGamepad(getGamepads: () => readonly (Gamepad | null)[]): GamepadMappingResult {
  const gamepad = getGamepads().find((candidate): candidate is Gamepad => Boolean(candidate?.connected))
  if (!gamepad) {
    return { actions: createEmptyActions(), status: emptyControllerStatus() }
  }
  return mapStandardGamepad(gamepad)
}
```

- [ ] **Step 5: Implement the React input hook**

`src/input/useInput.ts`:

```ts
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import type { InputActions } from '../game/types'
import { emptyControllerStatus, pollFirstGamepad, type ControllerStatus } from './gamepad'
import { createEmptyActions, keyboardReducer } from './keyboard'

export type InputSnapshot = {
  actionsRef: MutableRefObject<InputActions>
  controller: ControllerStatus
}

function mergeActions(gamepad: InputActions, keyboard: InputActions): InputActions {
  return {
    move: {
      x: gamepad.move.x || keyboard.move.x,
      y: gamepad.move.y || keyboard.move.y,
    },
    ascend: gamepad.ascend || keyboard.ascend,
    descend: gamepad.descend || keyboard.descend,
    pause: gamepad.pause || keyboard.pause,
    confirm: gamepad.confirm || keyboard.confirm,
    back: gamepad.back || keyboard.back,
    reset: gamepad.reset || keyboard.reset,
  }
}

function sameControllerStatus(a: ControllerStatus, b: ControllerStatus): boolean {
  return (
    a.connected === b.connected &&
    a.id === b.id &&
    a.mapping === b.mapping &&
    a.index === b.index &&
    a.axes.length === b.axes.length &&
    a.buttons.length === b.buttons.length &&
    a.axes.every((axis, index) => axis === b.axes[index]) &&
    a.buttons.every((button, index) => button === b.buttons[index])
  )
}

export function useInput(): InputSnapshot {
  const keyboardActionsRef = useRef<InputActions>(createEmptyActions())
  const actionsRef = useRef<InputActions>(createEmptyActions())
  const [controller, setController] = useState<ControllerStatus>(emptyControllerStatus)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      keyboardActionsRef.current = keyboardReducer(keyboardActionsRef.current, {
        code: event.code,
        pressed: true,
      })
    }
    const onKeyUp = (event: KeyboardEvent) => {
      keyboardActionsRef.current = keyboardReducer(keyboardActionsRef.current, {
        code: event.code,
        pressed: false,
      })
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const result = pollFirstGamepad(() => navigator.getGamepads())
      actionsRef.current = mergeActions(result.actions, keyboardActionsRef.current)
      setController((current) => (sameControllerStatus(current, result.status) ? current : result.status))
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return { actionsRef, controller }
}
```

- [ ] **Step 6: Run input tests and build**

Run:

```bash
npm run test -- src/input/input.test.ts
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 7: Commit input mapping**

```bash
git add src/input
git commit -m "feat: add controller-first input mapping"
```

## Task 4: Wire App State, Menus, HUD, And Controller Setup

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/ui/Hud.tsx`
- Create: `src/ui/Menus.tsx`
- Create: `src/ui/ControllerSetup.tsx`
- Create: `src/ui/ui.test.tsx`

- [ ] **Step 1: Write failing UI tests**

`src/ui/ui.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createInitialGameState } from '../game/simulation'
import { emptyControllerStatus } from '../input/gamepad'
import { ControllerSetup } from './ControllerSetup'
import { Hud } from './Hud'
import { StartMenu } from './Menus'

describe('HUD and menus', () => {
  it('renders compact pollen and score chips', () => {
    const state = {
      ...createInitialGameState(),
      bee: { ...createInitialGameState().bee, carriedPollen: 3 },
      score: 250,
    }

    render(<Hud state={state} />)

    expect(screen.getByText('Pollen 3/5')).toBeInTheDocument()
    expect(screen.getByText('Score 250')).toBeInTheDocument()
    expect(screen.getByLabelText('Pollen sense heat map')).toBeInTheDocument()
  })

  it('renders controller-first setup status', () => {
    render(<ControllerSetup controller={emptyControllerStatus()} />)

    expect(screen.getByRole('heading', { name: 'Controller Setup' })).toBeInTheDocument()
    expect(screen.getByText('No controller detected')).toBeInTheDocument()
    expect(screen.getByText('8BitDo SN30 Pro setup')).toBeInTheDocument()
  })

  it('renders the start menu actions', () => {
    render(<StartMenu onStart={() => undefined} onControllerSetup={() => undefined} onOptions={() => undefined} />)

    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Controller Setup' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Options' })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run UI tests to verify failure**

Run:

```bash
npm run test -- src/ui/ui.test.tsx
```

Expected: FAIL because UI files do not exist.

- [ ] **Step 3: Create HUD component**

`src/ui/Hud.tsx`:

```tsx
import type { GameState } from '../game/types'

type HudProps = {
  state: GameState
}

export function Hud({ state }: HudProps) {
  const activeFlower = state.level.flowers.find((flower) => flower.deliveryProgress > 0)
  const nearbyFlowers = state.level.flowers.filter((flower) => !flower.completed).slice(0, 4)

  return (
    <div className="hud" aria-label="Game HUD">
      <div className="hud-chip">Pollen {state.bee.carriedPollen}/{state.bee.capacity}</div>
      <div className="hud-chip hud-score">Score {state.score}</div>
      <div className="pollen-sense" aria-label="Pollen sense heat map">
        {nearbyFlowers.map((flower) => (
          <span
            key={flower.id}
            className={`sense-dot sense-tier-${flower.tier}`}
            style={{
              left: `${50 + flower.position.x * 2}%`,
              top: `${50 + flower.position.z * 2}%`,
            }}
            title={flower.species}
          />
        ))}
      </div>
      {activeFlower ? (
        <div className="context-prompt">
          Hover to deliver {Math.round(activeFlower.deliveryProgress * 100)}%
        </div>
      ) : null}
    </div>
  )
}
```

- [ ] **Step 4: Create menus and controller setup**

`src/ui/Menus.tsx`:

```tsx
type StartMenuProps = {
  onStart: () => void
  onControllerSetup: () => void
  onOptions: () => void
}

type PauseMenuProps = StartMenuProps & {
  onResume: () => void
}

export function StartMenu({ onStart, onControllerSetup, onOptions }: StartMenuProps) {
  return (
    <div className="menu-panel">
      <p className="eyebrow">Controller-first backyard flight</p>
      <h1>Bee Flyer</h1>
      <div className="menu-actions">
        <button onClick={onStart}>Start</button>
        <button onClick={onControllerSetup}>Controller Setup</button>
        <button onClick={onOptions}>Options</button>
      </div>
    </div>
  )
}

export function PauseMenu({ onResume, onStart, onControllerSetup, onOptions }: PauseMenuProps) {
  return (
    <div className="menu-panel menu-panel-small">
      <h2>Paused</h2>
      <div className="menu-actions">
        <button onClick={onResume}>Resume</button>
        <button onClick={onStart}>Restart</button>
        <button onClick={onControllerSetup}>Controller Setup</button>
        <button onClick={onOptions}>Options</button>
      </div>
    </div>
  )
}

export function OptionsMenu({ onBack }: { onBack: () => void }) {
  return (
    <div className="menu-panel menu-panel-small">
      <h2>Options</h2>
      <label className="option-row">
        Camera sensitivity
        <input type="range" min="0.5" max="1.5" step="0.1" defaultValue="1" />
      </label>
      <label className="option-row">
        Reduced motion
        <input type="checkbox" />
      </label>
      <label className="option-row">
        Debug HUD
        <input type="checkbox" />
      </label>
      <button onClick={onBack}>Back</button>
    </div>
  )
}
```

`src/ui/ControllerSetup.tsx`:

```tsx
import type { ControllerStatus } from '../input/gamepad'

type ControllerSetupProps = {
  controller: ControllerStatus
  onBack?: () => void
}

export function ControllerSetup({ controller, onBack }: ControllerSetupProps) {
  return (
    <div className="menu-panel controller-panel">
      <h2>Controller Setup</h2>
      <p className={controller.connected ? 'status-good' : 'status-muted'}>
        {controller.connected ? 'Controller detected' : 'No controller detected'}
      </p>
      <dl className="controller-readout">
        <div>
          <dt>ID</dt>
          <dd>{controller.id}</dd>
        </div>
        <div>
          <dt>Mapping</dt>
          <dd>{controller.mapping || 'none reported'}</dd>
        </div>
        <div>
          <dt>Axes</dt>
          <dd>{controller.axes.map((axis) => axis.toFixed(2)).join(', ') || 'none'}</dd>
        </div>
        <div>
          <dt>Buttons</dt>
          <dd>{controller.buttons.map((button) => button.toFixed(1)).join(', ') || 'none'}</dd>
        </div>
      </dl>
      <section className="setup-note">
        <h3>8BitDo SN30 Pro setup</h3>
        <p>Pair the controller in macOS Bluetooth settings, then press a button or move a stick while this screen is open.</p>
        <a href="https://support.8bitdo.com/Manual/sn30-pro/" target="_blank" rel="noreferrer">
          Open official 8BitDo manual
        </a>
      </section>
      {onBack ? <button onClick={onBack}>Back</button> : null}
    </div>
  )
}
```

- [ ] **Step 5: Wire App state and menus**

`src/App.tsx`:

```tsx
import { useMemo, useState } from 'react'
import { createInitialGameState, startGame } from './game/simulation'
import type { GameState } from './game/types'
import { useInput } from './input/useInput'
import { ControllerSetup } from './ui/ControllerSetup'
import { Hud } from './ui/Hud'
import { OptionsMenu, PauseMenu, StartMenu } from './ui/Menus'

type MenuState = 'start' | 'playing' | 'paused' | 'controller-setup' | 'options'

export function App() {
  const input = useInput()
  const [state, setState] = useState<GameState>(() => createInitialGameState())
  const [menu, setMenu] = useState<MenuState>('start')
  const hudState = useMemo(() => ({ ...state, flow: menu === 'playing' ? 'playing' : state.flow }), [state, menu])

  const begin = () => {
    const next = startGame(createInitialGameState())
    setState(next)
    setMenu('playing')
  }

  return (
    <main className="app-shell">
      <section className="game-stage" aria-label="Bee Flyer game stage">
        <div className="scene-placeholder">3D scene connects in Task 5</div>
        {menu === 'playing' ? <Hud state={hudState} /> : null}
        {menu === 'start' ? (
          <StartMenu onStart={begin} onControllerSetup={() => setMenu('controller-setup')} onOptions={() => setMenu('options')} />
        ) : null}
        {menu === 'paused' ? (
          <PauseMenu
            onResume={() => setMenu('playing')}
            onStart={begin}
            onControllerSetup={() => setMenu('controller-setup')}
            onOptions={() => setMenu('options')}
          />
        ) : null}
        {menu === 'controller-setup' ? <ControllerSetup controller={input.controller} onBack={() => setMenu('start')} /> : null}
        {menu === 'options' ? <OptionsMenu onBack={() => setMenu(state.flow === 'playing' ? 'paused' : 'start')} /> : null}
      </section>
    </main>
  )
}
```

- [ ] **Step 6: Replace CSS with HUD/menu styles**

Add these sections to `src/styles.css` after the existing global rules:

```css
.game-stage {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(circle at 67% 20%, rgba(244, 200, 74, 0.24), transparent 17rem),
    linear-gradient(180deg, #6aa9c8 0%, #456b48 48%, #7d5140 100%);
}

.scene-placeholder {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: rgba(248, 242, 220, 0.5);
}

.hud {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 10;
}

.hud-chip {
  position: absolute;
  top: 16px;
  left: 16px;
  border: 1px solid rgba(248, 242, 220, 0.16);
  border-radius: 8px;
  background: var(--ui-panel);
  padding: 10px 14px;
  font-weight: 700;
}

.hud-score {
  right: 16px;
  left: auto;
}

.pollen-sense {
  position: absolute;
  right: 18px;
  bottom: 18px;
  width: 86px;
  height: 86px;
  border: 1px solid rgba(248, 242, 220, 0.16);
  border-radius: 50%;
  background: rgba(18, 25, 19, 0.52);
  box-shadow: inset 0 0 22px rgba(244, 200, 74, 0.1);
}

.sense-dot {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.sense-tier-1 {
  background: #f4c84a;
}

.sense-tier-2 {
  background: #9d7cf4;
}

.sense-tier-3 {
  background: #f8f2dc;
}

.context-prompt {
  position: absolute;
  bottom: 26px;
  left: 50%;
  border-radius: 999px;
  background: rgba(244, 200, 74, 0.86);
  color: #221b0f;
  padding: 8px 12px;
  transform: translateX(-50%);
  font-weight: 800;
}

.menu-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 20;
  width: min(420px, calc(100vw - 32px));
  border: 1px solid rgba(248, 242, 220, 0.16);
  border-radius: 8px;
  background: var(--ui-panel-strong);
  padding: 24px;
  transform: translate(-50%, -50%);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
}

.menu-panel h1,
.menu-panel h2 {
  margin: 0 0 16px;
}

.eyebrow {
  margin: 0 0 6px;
  color: var(--ui-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
}

.menu-actions {
  display: grid;
  gap: 10px;
}

.menu-actions button,
.menu-panel > button {
  border: 1px solid rgba(248, 242, 220, 0.18);
  border-radius: 8px;
  background: rgba(248, 242, 220, 0.1);
  color: var(--ui-ink);
  padding: 10px 12px;
}

.menu-actions button:focus-visible,
.menu-panel > button:focus-visible {
  outline: 2px solid var(--ui-gold);
  outline-offset: 2px;
}

.controller-readout div,
.option-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid rgba(248, 242, 220, 0.1);
  padding: 9px 0;
}

.controller-readout dt {
  color: var(--ui-muted);
}

.controller-readout dd {
  margin: 0;
  text-align: right;
}

.status-good {
  color: #9ee29d;
}

.status-muted {
  color: var(--ui-muted);
}

.setup-note {
  margin: 16px 0;
  color: var(--ui-muted);
}
```

- [ ] **Step 7: Run UI tests and full checks**

Run:

```bash
npm run test
npm run build
```

Expected: all unit/component tests pass and build succeeds.

- [ ] **Step 8: Commit UI shell**

```bash
git add src/App.tsx src/styles.css src/ui
git commit -m "feat: add HUD and controller-first menus"
```

## Task 5: Add The R3F Scene Shell And Camera Bridge

**Files:**
- Modify: `src/App.tsx`
- Create: `src/scene/GameCanvas.tsx`
- Create: `src/scene/GameScene.tsx`
- Create: `src/scene/CameraRig.tsx`
- Create: `src/scene/Bee.tsx`
- Create: `src/scene/DebugScene.tsx`

- [ ] **Step 1: Create the Canvas root**

`src/scene/GameCanvas.tsx`:

```tsx
import { Canvas } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import type { GameState, InputActions } from '../game/types'
import { GameScene } from './GameScene'

type GameCanvasProps = {
  state: GameState
  actionsRef: MutableRefObject<InputActions>
  onStateChange: (state: GameState) => void
  debug?: boolean
}

export function GameCanvas({ state, actionsRef, onStateChange, debug = false }: GameCanvasProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 4, 10], fov: 58, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <GameScene state={state} actionsRef={actionsRef} onStateChange={onStateChange} debug={debug} />
    </Canvas>
  )
}
```

- [ ] **Step 2: Create the frame-loop bridge**

`src/scene/GameScene.tsx`:

```tsx
import { Environment, Sky } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, type MutableRefObject } from 'react'
import { updateGame } from '../game/simulation'
import type { GameState, InputActions } from '../game/types'
import { Bee } from './Bee'
import { CameraRig } from './CameraRig'
import { DebugScene } from './DebugScene'

type GameSceneProps = {
  state: GameState
  actionsRef: MutableRefObject<InputActions>
  onStateChange: (state: GameState) => void
  debug: boolean
}

export function GameScene({ state, actionsRef, onStateChange, debug }: GameSceneProps) {
  const stateRef = useRef(state)
  stateRef.current = state

  useFrame((_, delta) => {
    const next = updateGame(stateRef.current, { dt: delta, actions: actionsRef.current })
    if (next !== stateRef.current) {
      onStateChange(next)
    }
  })

  return (
    <>
      <Sky sunPosition={[5, 8, 2]} turbidity={4} rayleigh={1.2} />
      <ambientLight intensity={0.65} />
      <directionalLight castShadow position={[6, 10, 4]} intensity={2.2} shadow-mapSize={[2048, 2048]} />
      <Environment preset="park" />
      <Bee bee={state.bee} />
      <CameraRig target={state.bee.position} />
      {debug ? <DebugScene state={state} /> : null}
    </>
  )
}
```

- [ ] **Step 3: Add bee, camera, and debug components**

`src/scene/Bee.tsx`:

```tsx
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { BeeState } from '../game/types'

export function Bee({ bee }: { bee: BeeState }) {
  const leftWing = useRef<Group>(null)
  const rightWing = useRef<Group>(null)

  useFrame(({ clock }) => {
    const flap = Math.sin(clock.elapsedTime * 42) * 0.45
    if (leftWing.current) leftWing.current.rotation.z = flap
    if (rightWing.current) rightWing.current.rotation.z = -flap
  })

  return (
    <group position={[bee.position.x, bee.position.y, bee.position.z]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.28, 0.72, 8, 16]} />
        <meshStandardMaterial color="#d99b2b" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0, 0.18]}>
        <boxGeometry args={[0.58, 0.34, 0.08]} />
        <meshStandardMaterial color="#2b261e" roughness={0.8} />
      </mesh>
      <group ref={leftWing} position={[-0.22, 0.18, 0.02]}>
        <mesh>
          <sphereGeometry args={[0.28, 12, 8]} />
          <meshStandardMaterial color="#eaf7ff" transparent opacity={0.42} roughness={0.2} />
        </mesh>
      </group>
      <group ref={rightWing} position={[0.22, 0.18, 0.02]}>
        <mesh>
          <sphereGeometry args={[0.28, 12, 8]} />
          <meshStandardMaterial color="#eaf7ff" transparent opacity={0.42} roughness={0.2} />
        </mesh>
      </group>
    </group>
  )
}
```

`src/scene/CameraRig.tsx`:

```tsx
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { Vec3 } from '../game/types'

const cameraOffset = new Vector3(0, 2.6, 7)
const lookOffset = new Vector3(0, 0.7, 0)

export function CameraRig({ target }: { target: Vec3 }) {
  const { camera } = useThree()

  useFrame(() => {
    const targetPosition = new Vector3(target.x, target.y, target.z)
    const desired = targetPosition.clone().add(cameraOffset)
    camera.position.lerp(desired, 0.08)
    camera.lookAt(targetPosition.clone().add(lookOffset))
  })

  return null
}
```

`src/scene/DebugScene.tsx`:

```tsx
import type { GameState } from '../game/types'

export function DebugScene({ state }: { state: GameState }) {
  return (
    <group>
      <mesh position={[0, state.level.bounds.min.y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 22]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.12} />
      </mesh>
      {state.level.obstacles.map((obstacle) => (
        <mesh key={obstacle.id} position={[obstacle.position.x, obstacle.position.y, obstacle.position.z]}>
          <boxGeometry args={[obstacle.halfExtents.x * 2, obstacle.halfExtents.y * 2, obstacle.halfExtents.z * 2]} />
          <meshBasicMaterial color="#ff6b6b" wireframe transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  )
}
```

- [ ] **Step 4: Replace App placeholder with GameCanvas**

Modify `src/App.tsx` imports:

```tsx
import { GameCanvas } from './scene/GameCanvas'
```

Replace `<div className="scene-placeholder">3D scene connects in Task 5</div>` with:

```tsx
<GameCanvas
  state={state}
  actionsRef={input.actionsRef}
  onStateChange={(next) => {
    setState(next)
    if (next.flow === 'paused') setMenu('paused')
  }}
/>
```

- [ ] **Step 5: Run checks**

Run:

```bash
npm run test
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 6: Commit scene shell**

```bash
git add src/App.tsx src/scene
git commit -m "feat: add React Three Fiber scene shell"
```

## Task 6: Build The Backyard Macro Blockout

**Files:**
- Create: `src/scene/BackyardBlockout.tsx`
- Modify: `src/scene/GameScene.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Create backyard blockout component**

`src/scene/BackyardBlockout.tsx`:

```tsx
import type { BackyardLevel } from '../game/types'

type BlockProps = {
  level: BackyardLevel
}

function Box({
  position,
  scale,
  color,
  roughness = 0.8,
}: {
  position: [number, number, number]
  scale: [number, number, number]
  color: string
  roughness?: number
}) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={scale} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  )
}

function Shrub({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#416a3c" roughness={0.95} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.6, 0.2, -0.3]}>
        <sphereGeometry args={[0.75, 16, 10]} />
        <meshStandardMaterial color="#5b7f43" roughness={0.95} />
      </mesh>
    </group>
  )
}

function FlowerPot({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.55, 0.42, 0.7, 16]} />
        <meshStandardMaterial color="#6f3f2b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.55, 14, 8]} />
        <meshStandardMaterial color="#496f38" roughness={0.9} />
      </mesh>
      <mesh position={[0.12, 1.25, -0.08]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12} />
      </mesh>
    </group>
  )
}

export function BackyardBlockout({ level }: BlockProps) {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[32, 26]} />
        <meshStandardMaterial color="#9d5d46" roughness={0.88} />
      </mesh>

      <mesh receiveShadow position={[-1, 0.04, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15, 6.4]} />
        <meshStandardMaterial color="#1b9cb4" roughness={0.18} metalness={0.05} />
      </mesh>

      <Box position={[12.8, 1.4, 1]} scale={[0.4, 2.8, 10]} color="#5b3528" />
      <Box position={[0, 1.6, -10.5]} scale={[28, 3.2, 0.35]} color="#5c4a39" />
      <Box position={[7, 0.15, 8]} scale={[8, 0.3, 5.4]} color="#4d2f24" />
      <Box position={[5.5, 3.8, 8]} scale={[7, 0.28, 0.36]} color="#6d432e" />
      <Box position={[5.5, 3.8, 6]} scale={[7, 0.28, 0.36]} color="#6d432e" />
      <Box position={[3, 2.2, 7]} scale={[0.36, 4.4, 0.36]} color="#7b4a31" />
      <Box position={[8, 2.2, 7]} scale={[0.36, 4.4, 0.36]} color="#7b4a31" />
      <Box position={[6, 0.55, 3]} scale={[2.4, 1.1, 1.8]} color="#7a5d49" />
      <Box position={[10.5, 1.2, -8.8]} scale={[3, 2.4, 2.4]} color="#22282b" />

      <Shrub position={[-11, 0.9, -5]} scale={1.4} />
      <Shrub position={[-8, 0.8, -8]} scale={1.1} />
      <Shrub position={[11, 0.9, -4]} scale={1.2} />
      <Shrub position={[11, 0.9, 5]} scale={1.1} />
      <Shrub position={[-12, 0.9, 8]} scale={1.2} />

      <FlowerPot position={[8, 0, 6]} color="#f0b7c7" />
      <FlowerPot position={[10, 0, 3.5]} color="#9d7cf4" />
      <FlowerPot position={[-10, 0, 8]} color="#f4c84a" />

      {level.obstacles.map((obstacle) => (
        <mesh key={`collision-${obstacle.id}`} position={[obstacle.position.x, obstacle.position.y, obstacle.position.z]} visible={false}>
          <boxGeometry args={[obstacle.halfExtents.x * 2, obstacle.halfExtents.y * 2, obstacle.halfExtents.z * 2]} />
          <meshBasicMaterial color="red" />
        </mesh>
      ))}
    </group>
  )
}
```

- [ ] **Step 2: Add blockout to scene**

Modify `src/scene/GameScene.tsx` imports:

```tsx
import { BackyardBlockout } from './BackyardBlockout'
```

Add after lights:

```tsx
<BackyardBlockout level={state.level} />
```

- [ ] **Step 3: Run checks**

Run:

```bash
npm run test
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 4: Commit blockout**

```bash
git add src/scene/BackyardBlockout.tsx src/scene/GameScene.tsx src/styles.css
git commit -m "feat: add backyard macro blockout"
```

## Task 7: Render Pollen And Flower Targets

**Files:**
- Create: `src/scene/Collectibles.tsx`
- Modify: `src/scene/GameScene.tsx`

- [ ] **Step 1: Create Collectibles renderer**

`src/scene/Collectibles.tsx`:

```tsx
import type { BackyardLevel } from '../game/types'

const flowerColors = {
  1: '#f4c84a',
  2: '#9d7cf4',
  3: '#f8f2dc',
}

export function Collectibles({ level }: { level: BackyardLevel }) {
  return (
    <group>
      {level.pollen.map((pollen) =>
        pollen.collected ? null : (
          <mesh key={pollen.id} position={[pollen.position.x, pollen.position.y, pollen.position.z]}>
            <sphereGeometry args={[0.16, 16, 12]} />
            <meshStandardMaterial color="#ffe27a" emissive="#f4c84a" emissiveIntensity={0.8} />
          </mesh>
        ),
      )}
      {level.flowers.map((flower) => {
        const color = flowerColors[flower.tier]
        const progressScale = 1 + flower.deliveryProgress * 0.35
        return (
          <group key={flower.id} position={[flower.position.x, flower.position.y, flower.position.z]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.04, 1, 8]} />
              <meshStandardMaterial color="#4f7d3e" />
            </mesh>
            <mesh position={[0, 0.58, 0]} scale={[progressScale, progressScale, progressScale]}>
              <sphereGeometry args={[0.34, 18, 10]} />
              <meshStandardMaterial
                color={flower.completed ? '#6f7d66' : color}
                emissive={flower.completed ? '#000000' : color}
                emissiveIntensity={flower.completed ? 0 : 0.16 + flower.deliveryProgress * 0.45}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <ringGeometry args={[flower.radius * 0.85, flower.radius, 32]} />
              <meshBasicMaterial color={color} transparent opacity={flower.completed ? 0.08 : 0.22} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
```

- [ ] **Step 2: Add Collectibles to scene**

Modify `src/scene/GameScene.tsx` imports:

```tsx
import { Collectibles } from './Collectibles'
```

Add after `<BackyardBlockout level={state.level} />`:

```tsx
<Collectibles level={state.level} />
```

- [ ] **Step 3: Run checks**

Run:

```bash
npm run test
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 4: Commit collectibles**

```bash
git add src/scene/Collectibles.tsx src/scene/GameScene.tsx
git commit -m "feat: render pollen and flower targets"
```

## Task 8: Complete App Flow And Pause Behavior

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/game/simulation.ts`
- Modify: `src/game/simulation.test.ts`

- [ ] **Step 1: Add a pause-edge regression test**

Append to `src/game/simulation.test.ts`:

```ts
it('toggles pause from playing state', () => {
  const state = { ...createInitialGameState(), flow: 'playing' as const }
  const paused = updateGame(state, {
    dt: 0.016,
    actions: {
      move: { x: 0, y: 0 },
      ascend: false,
      descend: false,
      pause: true,
      confirm: false,
      back: false,
      reset: false,
    },
  })

  expect(paused.flow).toBe('paused')
})
```

- [ ] **Step 2: Run test**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: PASS if Task 2 pause logic already satisfies it; if it fails, inspect pause handling before changing UI.

- [ ] **Step 3: Make App menu state follow simulation flow**

Replace the `onStateChange` passed to `GameCanvas` in `src/App.tsx`:

```tsx
onStateChange={(next) => {
  setState(next)
  if (next.flow === 'paused') setMenu('paused')
}}
```

Make `PauseMenu` resume set both menu and state:

```tsx
onResume={() => {
  setState((current) => ({ ...current, flow: 'playing' }))
  setMenu('playing')
}}
```

Make start set both state and menu:

```tsx
const begin = () => {
  const next = startGame(createInitialGameState())
  setState(next)
  setMenu('playing')
}
```

- [ ] **Step 4: Run checks**

Run:

```bash
npm run test
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 5: Commit app flow**

```bash
git add src/App.tsx src/game/simulation.ts src/game/simulation.test.ts
git commit -m "feat: wire game flow and pause behavior"
```

## Task 9: Add Browser Smoke Tests

**Files:**
- Create: `e2e/smoke.spec.ts`
- Modify: `package.json` if Playwright install prompt requires browser installation docs.

- [ ] **Step 1: Create E2E smoke test**

`e2e/smoke.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test('loads start menu and controller setup', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Bee Flyer' })).toBeVisible()
  await page.getByRole('button', { name: 'Controller Setup' }).click()
  await expect(page.getByRole('heading', { name: 'Controller Setup' })).toBeVisible()
  await expect(page.getByText('8BitDo SN30 Pro setup')).toBeVisible()
})

test('starts the game and shows compact HUD', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByLabel('Game HUD')).toBeVisible()
  await expect(page.getByText('Pollen 0/5')).toBeVisible()
  await expect(page.getByLabel('Pollen sense heat map')).toBeVisible()
})
```

- [ ] **Step 2: Install Playwright browser if needed**

Run:

```bash
npx playwright install chromium
```

Expected: Chromium browser installs or is already installed.

- [ ] **Step 3: Run browser tests and full checks**

Run:

```bash
npm run test:e2e
npm run test
npm run build
```

Expected: e2e tests pass, unit tests pass, and build succeeds.

- [ ] **Step 4: Commit browser tests**

```bash
git add e2e package.json package-lock.json
git commit -m "test: add browser smoke coverage"
```

## Task 10: Manual Visual And Controller Verification

**Files:**
- Modify: `docs/superpowers/plans/2026-06-13-bee-flyer-first-pass.md` only to check off completed steps during execution.
- No source files should change in this task unless verification finds a bug.

- [ ] **Step 1: Start the dev server**

Run:

```bash
npm run dev -- --port 5173
```

Expected: Vite reports a local URL at `http://127.0.0.1:5173/`.

- [ ] **Step 2: Open the local game in the in-app browser**

Use Browser plugin and navigate to:

```text
http://127.0.0.1:5173/
```

Expected: start menu appears over the 3D backyard scene.

- [ ] **Step 3: Verify canvas is nonblank and framed**

Use a browser screenshot and check:

- Bee is visible.
- Backyard blockout is visible.
- Pool, brick patio, deck/pergola, foliage, and flower targets are distinguishable.
- HUD does not cover the center or lower-middle playfield.

Expected: screenshots read as a macro backyard game prototype, not a blank canvas or generic app screen.

- [ ] **Step 4: Verify keyboard fallback**

With keyboard:

- Click Start.
- Press `WASD` to move.
- Hold `Space` to ascend.
- Hold `Shift` to descend.
- Press `Esc` to pause.

Expected: bee moves smoothly, HUD remains visible, pause menu opens, and no console errors appear.

- [ ] **Step 5: Pair and verify 8BitDo SN30 Pro**

On macOS:

1. Open System Settings > Bluetooth.
2. Put the 8BitDo SN30 Pro into pairing mode using the official manual's macOS/Apple instructions.
3. Pair it when it appears.
4. Return to the game Controller Setup screen.
5. Move the left stick and press triggers/buttons.

Expected:

- Controller Setup reports a connected controller.
- ID/mapping fields populate.
- Axes/buttons update live.
- Left stick moves the bee after starting the game.
- Right trigger ascends and left trigger descends, or the observed live inputs identify the remap needed.

- [ ] **Step 6: Run final checks**

Run:

```bash
npm run test
npm run test:e2e
npm run build
git status --short
```

Expected: all tests pass, build succeeds, and only intentional plan checkbox edits remain.

- [ ] **Step 7: Commit verification notes if plan checkboxes changed**

```bash
git add docs/superpowers/plans/2026-06-13-bee-flyer-first-pass.md
git commit -m "docs: update Bee Flyer implementation progress"
```

## Spec Coverage Checklist

- Systems foundation: Tasks 1-5.
- Simulation state/update loop: Task 2.
- Controller-first action mapping and setup screen: Tasks 3-4 and Task 10.
- Keyboard fallback: Tasks 3 and 10.
- R3F scene root and DOM HUD separation: Tasks 4-5.
- Backyard visual blockout: Task 6.
- Bee rendering and camera follow: Task 5.
- Pollen and flower targets: Task 7.
- Hover delivery, scoring, collision spill: Task 2, rendered in Tasks 4 and 7.
- Minimal HUD plus bottom-right pollen-sense heat map: Task 4.
- Start/pause/options/controller menus: Task 4.
- Browser and manual verification: Tasks 9-10.

## Execution Notes

- Keep commits task-sized.
- Run `npm run test` and `npm run build` after each source task.
- Run `npm run test:e2e` after browser coverage exists.
- Do not tune flight controls against keyboard alone. Keyboard is development fallback; controller play is the acceptance target.
- Treat the visual blockout as a milestone. If scale, obstacle spacing, or camera sightlines feel wrong, fix them before deep flight tuning.

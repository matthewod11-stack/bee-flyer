# Bee Flyer Third-Person Flight Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the first-pass world-axis bee movement with controller-first heading-based third-person flight, a medium chase camera, natural sink, right-trigger lift, left-trigger descend, and bee banking while preserving pollen pickup and flower delivery.

**Architecture:** Keep the current boundaries intact. `src/game` owns serializable flight state, heading, lift/sink, collision, pollen, delivery, and scoring. `src/input` continues to map physical keyboard/gamepad signals into existing abstract actions. `src/scene` renders the bee and camera from simulation state, with pure camera math extracted for tests where useful. `src/ui` only changes control copy.

**Tech Stack:** TypeScript, Vite, React, React Three Fiber, Three.js, Drei, Vitest, Testing Library, Playwright.

---

## Source Map

- Modify `src/game/types.ts`: add `heading`, `turnRate`, and `assistedHover` to `BeeState`.
- Modify `src/game/constants.ts`: add flight tuning constants for heading turn, reverse drift, natural sink, and chase camera support.
- Modify `src/game/math.ts`: add heading helpers used by simulation and scene math.
- Modify `src/game/simulation.ts`: replace world-axis horizontal movement with heading, turn, thrust, natural sink, lift, and accelerated descend.
- Modify `src/game/simulation.test.ts`: update old movement expectations and add flight-model coverage.
- Modify `src/scene/Bee.tsx`: render bee yaw from heading and add bank/pitch response.
- Modify `src/scene/CameraRig.tsx`: follow behind heading rather than using a fixed world offset.
- Create `src/scene/chaseCamera.ts`: pure camera-frame helper for the medium chase view.
- Create `src/scene/chaseCamera.test.ts`: unit coverage for chase camera positioning.
- Modify `src/ui/ControllerSetup.tsx`: update control copy for third-person flight.
- Modify `src/ui/ui.test.tsx`: assert updated controller setup copy.
- Modify `e2e/smoke.spec.ts`: keep smoke coverage aligned with the third-person flight build.

## Task 1: Add Flight State, Constants, And Heading Math

**Files:**
- Modify: `src/game/types.ts`
- Modify: `src/game/constants.ts`
- Modify: `src/game/math.ts`
- Modify: `src/game/simulation.ts`
- Modify: `src/game/simulation.test.ts`

- [ ] **Step 1: Write failing tests for initial flight state and heading math**

Add these imports at the top of `src/game/simulation.test.ts`:

```ts
import { headingForward, wrapAngleRadians } from './math'
```

Add these tests inside `describe('game simulation', () => { ... })` after the existing defaults test:

```ts
  it('starts with explicit third-person flight state', () => {
    const state = createInitialGameState()

    expect(state.bee.heading).toBe(0)
    expect(state.bee.turnRate).toBe(0)
    expect(state.bee.assistedHover).toBe(true)
  })

  it('derives forward direction from bee heading', () => {
    expect(headingForward(0)).toEqual({ x: 0, z: -1 })
    expect(headingForward(Math.PI / 2).x).toBeCloseTo(1)
    expect(headingForward(Math.PI / 2).z).toBeCloseTo(0)
    expect(headingForward(Math.PI).x).toBeCloseTo(0)
    expect(headingForward(Math.PI).z).toBeCloseTo(1)
  })

  it('wraps heading into the negative-pi to pi range', () => {
    expect(wrapAngleRadians(Math.PI + 0.25)).toBeCloseTo(-Math.PI + 0.25)
    expect(wrapAngleRadians(-Math.PI - 0.25)).toBeCloseTo(Math.PI - 0.25)
    expect(wrapAngleRadians(0.75)).toBeCloseTo(0.75)
  })
```

- [ ] **Step 2: Run tests to verify the new tests fail**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: fails because `headingForward`, `wrapAngleRadians`, and the new bee fields do not exist.

- [ ] **Step 3: Add BeeState fields**

Update `BeeState` in `src/game/types.ts`:

```ts
export type BeeState = {
  position: Vec3
  velocity: Vec3
  heading: number
  turnRate: number
  assistedHover: boolean
  carriedPollen: number
  capacity: number
  collisionCooldown: number
}
```

- [ ] **Step 4: Add flight tuning constants**

Update `src/game/constants.ts` so it contains these movement constants. Keep existing non-movement constants unchanged.

```ts
export const BEE_CAPACITY = 5
export const BEE_START_POSITION = { x: -7, y: 2.4, z: 6 }
export const BEE_INITIAL_HEADING = 0
export const BEE_MAX_SPEED = 8
export const BEE_REVERSE_SPEED = 2.4
export const BEE_ACCELERATION = 18
export const BEE_DRAG = 7.5
export const BEE_TURN_RATE = Math.PI * 1.25
export const BEE_TURN_ACCELERATION = 18
export const BEE_TURN_DRAG = 9
export const BEE_ASCEND_SPEED = 3.8
export const BEE_NATURAL_SINK_SPEED = 1.05
export const BEE_DESCEND_SPEED = 4.2
export const BEE_MIN_ALTITUDE = 0.8
export const BEE_MAX_ALTITUDE = 7.5
export const POLLEN_PICKUP_RADIUS = 0.75
export const DELIVERY_SECONDS = 1
export const COLLISION_COOLDOWN_SECONDS = 0.75
export const COLLISION_SPILL_AMOUNT = 1
```

- [ ] **Step 5: Add heading math helpers**

Add these exports to `src/game/math.ts` after `length2`:

```ts
export function wrapAngleRadians(angle: number): number {
  if (!Number.isFinite(angle)) {
    return 0
  }

  let wrapped = angle
  while (wrapped > Math.PI) wrapped -= Math.PI * 2
  while (wrapped <= -Math.PI) wrapped += Math.PI * 2
  return wrapped
}

export function headingForward(heading: number): { x: number; z: number } {
  const safeHeading = Number.isFinite(heading) ? heading : 0
  return {
    x: Math.sin(safeHeading),
    z: -Math.cos(safeHeading),
  }
}
```

- [ ] **Step 6: Initialize the new flight fields**

Update the `createInitialGameState` bee object in `src/game/simulation.ts`:

```ts
    bee: {
      position: { ...BEE_START_POSITION },
      velocity: { x: 0, y: 0, z: 0 },
      heading: BEE_INITIAL_HEADING,
      turnRate: 0,
      assistedHover: true,
      carriedPollen: 0,
      capacity: BEE_CAPACITY,
      collisionCooldown: 0,
    },
```

Add `BEE_INITIAL_HEADING` to the constants import list.

- [ ] **Step 7: Include new fields in identity checks**

Update `sameBee` in `src/game/simulation.ts`:

```ts
function sameBee(a: GameState['bee'], b: GameState['bee']): boolean {
  return (
    sameVec3(a.position, b.position) &&
    sameVec3(a.velocity, b.velocity) &&
    a.heading === b.heading &&
    a.turnRate === b.turnRate &&
    a.assistedHover === b.assistedHover &&
    a.carriedPollen === b.carriedPollen &&
    a.capacity === b.capacity &&
    a.collisionCooldown === b.collisionCooldown
  )
}
```

- [ ] **Step 8: Run the focused tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: all `src/game/simulation.test.ts` tests pass.

- [ ] **Step 9: Commit Task 1**

```bash
git add src/game/types.ts src/game/constants.ts src/game/math.ts src/game/simulation.ts src/game/simulation.test.ts
git commit -m "feat: add bee flight heading state"
```

## Task 2: Replace World-Axis Movement With Heading-Based Thrust

**Files:**
- Modify: `src/game/simulation.ts`
- Modify: `src/game/simulation.test.ts`

- [ ] **Step 1: Replace the old world-axis movement test with heading-based tests**

Remove the existing test named `moves the bee with camera-relative input and ascent`.

Add these tests in its place:

```ts
  it('turns the bee heading with horizontal flight input', () => {
    const state = { ...createInitialGameState(), flow: 'playing' as const }
    const next = updateGame(state, input({ move: { x: 1, y: 0 } }, 0.25))

    expect(next.bee.heading).toBeGreaterThan(state.bee.heading)
    expect(next.bee.turnRate).toBeGreaterThan(0)
    expect(next.bee.assistedHover).toBe(false)
  })

  it('thrusts forward along the current bee heading', () => {
    const state = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        heading: Math.PI / 2,
        assistedHover: false,
      },
    }

    const next = updateGame(state, input({ move: { x: 0, y: 1 } }, 0.25))

    expect(next.bee.velocity.x).toBeGreaterThan(0)
    expect(Math.abs(next.bee.velocity.z)).toBeLessThan(0.001)
    expect(next.bee.position.x).toBeGreaterThan(state.bee.position.x)
  })

  it('brakes into limited reverse drift along bee heading', () => {
    const state = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        heading: 0,
        assistedHover: false,
      },
    }

    const next = updateGame(state, input({ move: { x: 0, y: -1 } }, 0.5))

    expect(next.bee.velocity.z).toBeGreaterThan(0)
    expect(horizontalSpeed(next)).toBeLessThan(BEE_MAX_SPEED / 2)
  })

  it('does not move forward when the left stick is neutral', () => {
    const state = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        assistedHover: true,
      },
    }

    const next = updateGame(state, input({}, 0.25))

    expect(next).toBe(state)
  })
```

- [ ] **Step 2: Run the focused tests to verify failures**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: heading/thrust tests fail because `updateGame` still maps stick axes directly to world velocity.

- [ ] **Step 3: Update simulation imports**

In `src/game/simulation.ts`, add these constants to the import list:

```ts
  BEE_REVERSE_SPEED,
  BEE_TURN_ACCELERATION,
  BEE_TURN_DRAG,
  BEE_TURN_RATE,
```

Add these math helpers to the import list:

```ts
  headingForward,
  wrapAngleRadians,
```

- [ ] **Step 4: Replace horizontal velocity calculation in `updateGame`**

Inside `updateGame`, replace the block from `const move = normalizeMove(...)` through the `const velocity = clampHorizontalSpeed(...)` declaration with:

```ts
  const move = normalizeMove(input.actions.move.x, input.actions.move.y)
  const hasTurnInput = move.x !== 0
  const hasThrustInput = move.y !== 0
  const hasVerticalInput = input.actions.ascend || input.actions.descend
  const hasFlightInput = hasTurnInput || hasThrustInput || hasVerticalInput
  const assistedHover = state.bee.assistedHover && !hasFlightInput
  const turnBlend = clamp(dt * (hasTurnInput ? BEE_TURN_ACCELERATION : BEE_TURN_DRAG), 0, 1)
  const turnRate = lerp(state.bee.turnRate, move.x * BEE_TURN_RATE, turnBlend)
  const heading = wrapAngleRadians(state.bee.heading + turnRate * dt)
  const forward = headingForward(heading)
  const thrustSpeed = move.y >= 0 ? move.y * BEE_MAX_SPEED : move.y * BEE_REVERSE_SPEED
  const desiredHorizontalVelocity = {
    x: forward.x * thrustSpeed,
    z: forward.z * thrustSpeed,
  }
  const horizontalBlend = clamp(dt * (hasThrustInput ? BEE_ACCELERATION : BEE_DRAG), 0, 1)
  const verticalBlend = clamp(dt * (hasVerticalInput ? BEE_ACCELERATION : BEE_DRAG), 0, 1)
  const velocity = clampHorizontalSpeed(
    {
      x: lerp(state.bee.velocity.x, desiredHorizontalVelocity.x, horizontalBlend),
      y: state.bee.velocity.y,
      z: lerp(state.bee.velocity.z, desiredHorizontalVelocity.z, horizontalBlend),
    },
    BEE_MAX_SPEED,
  )
```

- [ ] **Step 5: Store heading fields on the updated bee**

In the `let bee = { ... }` initialization inside `updateGame`, add:

```ts
    heading,
    turnRate,
    assistedHover,
```

The bee block should include those fields before `velocity`.

- [ ] **Step 6: Run focused tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: all `src/game/simulation.test.ts` tests pass.

- [ ] **Step 7: Commit Task 2**

```bash
git add src/game/simulation.ts src/game/simulation.test.ts
git commit -m "feat: add heading based bee thrust"
```

## Task 3: Add Natural Sink, Lift Effort, And Accelerated Descend

**Files:**
- Modify: `src/game/simulation.ts`
- Modify: `src/game/simulation.test.ts`

- [ ] **Step 1: Add vertical flight tests**

Add these tests after the heading/thrust tests:

```ts
  it('keeps assisted hover until the first meaningful flight input', () => {
    const state = { ...createInitialGameState(), flow: 'playing' as const }

    const idle = updateGame(state, input({}, 0.5))
    const started = updateGame(state, input({ move: { x: 0, y: 1 } }, 0.1))

    expect(idle).toBe(state)
    expect(started.bee.assistedHover).toBe(false)
  })

  it('sinks naturally after assisted hover has ended', () => {
    const state = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        assistedHover: false,
        position: { ...createInitialGameState().bee.position, y: 4 },
      },
    }

    const next = updateGame(state, input({}, 0.5))

    expect(next.bee.position.y).toBeLessThan(state.bee.position.y)
    expect(next.bee.velocity.y).toBeLessThan(0)
  })

  it('uses right trigger lift to climb against natural sink', () => {
    const state = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        assistedHover: false,
        position: { ...createInitialGameState().bee.position, y: 4 },
        velocity: { x: 0, y: -1, z: 0 },
      },
    }

    const next = updateGame(state, input({ ascend: true }, 0.5))

    expect(next.bee.velocity.y).toBeGreaterThan(0)
    expect(next.bee.position.y).toBeGreaterThan(state.bee.position.y)
  })

  it('uses left trigger descend to drop faster than natural sink', () => {
    const base = {
      ...createInitialGameState(),
      flow: 'playing' as const,
      bee: {
        ...createInitialGameState().bee,
        assistedHover: false,
        position: { ...createInitialGameState().bee.position, y: 4 },
      },
    }

    const sinking = updateGame(base, input({}, 0.5))
    const diving = updateGame(base, input({ descend: true }, 0.5))

    expect(diving.bee.velocity.y).toBeLessThan(sinking.bee.velocity.y)
    expect(diving.bee.position.y).toBeLessThan(sinking.bee.position.y)
  })
```

- [ ] **Step 2: Run focused tests to verify failures**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: the natural sink/lift/descend tests fail until vertical velocity is implemented.

- [ ] **Step 3: Update vertical velocity calculation**

In `src/game/simulation.ts`, add `BEE_NATURAL_SINK_SPEED` to the constants import list.

Add this block after `const verticalBlend = ...`:

```ts
  const desiredVerticalVelocity = assistedHover
    ? 0
    : input.actions.descend
      ? -BEE_DESCEND_SPEED
      : input.actions.ascend
        ? BEE_ASCEND_SPEED
        : -BEE_NATURAL_SINK_SPEED
```

Update the `velocity` object from Task 2 so the `y` field is:

```ts
      y: lerp(state.bee.velocity.y, desiredVerticalVelocity, verticalBlend),
```

- [ ] **Step 4: Update existing tests that assumed idle playing means no movement**

Keep the existing `preserves playing state identity when idle at rest` test, but make the setup explicit:

```ts
  it('preserves playing state identity when idle in assisted hover', () => {
    const state = { ...createInitialGameState(), flow: 'playing' as const }

    const next = updateGame(state, input())

    expect(next).toBe(state)
  })
```

The old test name can be replaced with this name.

- [ ] **Step 5: Run focused tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts
```

Expected: all `src/game/simulation.test.ts` tests pass.

- [ ] **Step 6: Commit Task 3**

```bash
git add src/game/simulation.ts src/game/simulation.test.ts
git commit -m "feat: add bee lift and natural sink"
```

## Task 4: Preserve Pollen, Flower, Collision, And Input Behavior

**Files:**
- Modify: `src/game/simulation.ts`
- Modify: `src/game/simulation.test.ts`
- Modify: `src/input/input.test.ts`

- [ ] **Step 1: Add collision heading regression coverage**

Add this test after the existing collision tests in `src/game/simulation.test.ts`:

```ts
  it('keeps heading stable after a soft collision bump', () => {
    const state = createInitialGameState()
    const obstacle = state.level.obstacles[0]
    const heading = 1.2

    const next = updateGame(
      {
        ...state,
        flow: 'playing' as const,
        bee: {
          ...state.bee,
          heading,
          turnRate: 0.4,
          assistedHover: false,
          position: { ...obstacle.position },
          carriedPollen: 2,
        },
      },
      input({}, 0),
    )

    expect(next.bee.heading).toBeCloseTo(heading)
    expect(Math.abs(next.bee.turnRate)).toBeLessThan(0.4)
    expect(next.bee.carriedPollen).toBe(1)
  })
```

- [ ] **Step 2: Strengthen controller trigger tests around the flight meaning**

In `src/input/input.test.ts`, update the test names without changing the mapping:

```ts
  it('maps analog right trigger values to lift effort', () => {
    const gamepad = standardGamepad({
      id: 'Analog Trigger Pad',
      buttons: Array.from({ length: 17 }, (_, index) => ({
        pressed: false,
        touched: index === 7,
        value: index === 7 ? 1 : 0,
      })),
    })

    const mapped = mapStandardGamepad(gamepad)

    expect(mapped.actions.ascend).toBe(true)
  })

  it('maps analog left trigger values to accelerated descend', () => {
    const gamepad = standardGamepad({
      id: 'Analog Trigger Pad',
      buttons: Array.from({ length: 17 }, (_, index) => ({
        pressed: false,
        touched: index === 6,
        value: index === 6 ? 1 : 0,
      })),
    })

    const mapped = mapStandardGamepad(gamepad)

    expect(mapped.actions.descend).toBe(true)
  })
```

- [ ] **Step 3: Run focused tests to verify the new collision test fails**

Run:

```bash
npm run test -- src/game/simulation.test.ts src/input/input.test.ts
```

Expected: input tests pass and the new collision heading regression fails because collision still leaves full `turnRate`.

- [ ] **Step 4: Dampen turn rate during collision without changing heading**

Inside the collision update block in `src/game/simulation.ts`, update the `bee = { ... }` assignment to include:

```ts
      turnRate: bee.turnRate * 0.25,
```

Do not assign `heading` in the collision block. The heading should remain whatever it was before collision response.

- [ ] **Step 5: Run focused tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts src/input/input.test.ts
```

Expected: both test files pass.

- [ ] **Step 6: Commit Task 4**

```bash
git add src/game/simulation.ts src/game/simulation.test.ts src/input/input.test.ts
git commit -m "test: preserve flight behavior through collisions"
```

## Task 5: Add A Testable Medium Chase Camera

**Files:**
- Create: `src/scene/chaseCamera.ts`
- Create: `src/scene/chaseCamera.test.ts`
- Modify: `src/scene/CameraRig.tsx`

- [ ] **Step 1: Write chase camera helper tests**

Create `src/scene/chaseCamera.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import type { BeeState } from '../game/types'
import { getChaseCameraFrame } from './chaseCamera'

function bee(overrides: Partial<BeeState> = {}): BeeState {
  return {
    position: { x: 0, y: 3, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    heading: 0,
    turnRate: 0,
    assistedHover: false,
    carriedPollen: 0,
    capacity: 5,
    collisionCooldown: 0,
    ...overrides,
  }
}

describe('chase camera frame', () => {
  it('positions the camera behind a north-facing bee', () => {
    const frame = getChaseCameraFrame(bee({ heading: 0 }), 1)

    expect(frame.position.z).toBeGreaterThan(0)
    expect(frame.position.y).toBeGreaterThan(3)
    expect(frame.lookAt.z).toBeLessThan(0)
  })

  it('positions the camera behind an east-facing bee', () => {
    const frame = getChaseCameraFrame(bee({ heading: Math.PI / 2 }), 1)

    expect(frame.position.x).toBeLessThan(0)
    expect(Math.abs(frame.position.z)).toBeLessThan(0.001)
    expect(frame.lookAt.x).toBeGreaterThan(0)
  })

  it('keeps camera sensitivity inside the supported tuning range', () => {
    const low = getChaseCameraFrame(bee(), -10)
    const high = getChaseCameraFrame(bee(), 10)

    expect(low.followRate).toBeGreaterThanOrEqual(4.2)
    expect(high.followRate).toBeLessThanOrEqual(8.5)
  })
})
```

- [ ] **Step 2: Run chase camera tests to verify failure**

Run:

```bash
npm run test -- src/scene/chaseCamera.test.ts
```

Expected: fails because `src/scene/chaseCamera.ts` does not exist.

- [ ] **Step 3: Create the chase camera helper**

Create `src/scene/chaseCamera.ts`:

```ts
import { clamp, headingForward } from '../game/math'
import type { BeeState, Vec3 } from '../game/types'

const BASE_DISTANCE = 5.8
const BASE_HEIGHT = 1.85
const LOOK_AHEAD = 3.2
const LOOK_HEIGHT = 0.45
const MIN_FOLLOW_RATE = 4.2
const MAX_FOLLOW_RATE = 8.5

export type ChaseCameraFrame = {
  position: Vec3
  lookAt: Vec3
  followRate: number
}

export function getChaseCameraFrame(bee: BeeState, cameraSensitivity: number): ChaseCameraFrame {
  const sensitivity = clamp(cameraSensitivity, 0.5, 1.5)
  const forward = headingForward(bee.heading)
  const speed = Math.hypot(bee.velocity.x, bee.velocity.z)
  const speedPullback = clamp(speed / 8, 0, 1) * 0.8
  const distance = BASE_DISTANCE + speedPullback
  const height = BASE_HEIGHT + speedPullback * 0.35
  const followRate = clamp(4.2 + sensitivity * 2.8, MIN_FOLLOW_RATE, MAX_FOLLOW_RATE)

  return {
    position: {
      x: bee.position.x - forward.x * distance,
      y: bee.position.y + height,
      z: bee.position.z - forward.z * distance,
    },
    lookAt: {
      x: bee.position.x + forward.x * LOOK_AHEAD,
      y: bee.position.y + LOOK_HEIGHT,
      z: bee.position.z + forward.z * LOOK_AHEAD,
    },
    followRate,
  }
}
```

- [ ] **Step 4: Wire `CameraRig` to the helper**

Replace `src/scene/CameraRig.tsx` with:

```tsx
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, type MutableRefObject } from 'react'
import { Vector3 } from 'three'
import type { GameState } from '../game/types'
import { getChaseCameraFrame } from './chaseCamera'

type CameraRigProps = {
  stateRef: MutableRefObject<GameState>
  cameraSensitivity: number
  reducedMotion: boolean
}

export function CameraRig({ stateRef, cameraSensitivity, reducedMotion }: CameraRigProps) {
  const { camera } = useThree()
  const desiredPosition = useMemo(() => new Vector3(), [])
  const lookAtTarget = useMemo(() => new Vector3(), [])

  useFrame((_, delta) => {
    const frame = getChaseCameraFrame(stateRef.current.bee, cameraSensitivity)
    const followRate = reducedMotion ? 12 : frame.followRate

    desiredPosition.set(frame.position.x, frame.position.y, frame.position.z)
    lookAtTarget.set(frame.lookAt.x, frame.lookAt.y, frame.lookAt.z)

    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * followRate))
    camera.lookAt(lookAtTarget)
  })

  return null
}
```

- [ ] **Step 5: Run focused scene tests**

Run:

```bash
npm run test -- src/scene/chaseCamera.test.ts
```

Expected: `src/scene/chaseCamera.test.ts` passes.

- [ ] **Step 6: Commit Task 5**

```bash
git add src/scene/chaseCamera.ts src/scene/chaseCamera.test.ts src/scene/CameraRig.tsx
git commit -m "feat: add heading based chase camera"
```

## Task 6: Render Heading, Bank, And Pitch On The Bee

**Files:**
- Modify: `src/scene/Bee.tsx`

- [ ] **Step 1: Update the bee body transform**

In `src/scene/Bee.tsx`, replace the `groupRef.current` transform block with:

```tsx
    if (groupRef.current) {
      const bank = reducedMotion ? 0 : -bee.turnRate * 0.18
      const forwardSpeed = Math.hypot(bee.velocity.x, bee.velocity.z)
      const pitchFromForward = reducedMotion ? 0 : -Math.min(0.22, forwardSpeed * 0.018)
      const pitchFromVertical = reducedMotion ? 0 : -bee.velocity.y * 0.025

      groupRef.current.position.set(bee.position.x, bee.position.y, bee.position.z)
      groupRef.current.rotation.set(pitchFromForward + pitchFromVertical, bee.heading, bank)
    }
```

- [ ] **Step 2: Run typecheck**

Run:

```bash
npm run lint
```

Expected: TypeScript passes.

- [ ] **Step 3: Commit Task 6**

```bash
git add src/scene/Bee.tsx
git commit -m "feat: bank bee into third person turns"
```

## Task 7: Update Controller Setup Copy For The New Flight Model

**Files:**
- Modify: `src/ui/ControllerSetup.tsx`
- Modify: `src/ui/ui.test.tsx`
- Modify: `e2e/smoke.spec.ts`

- [ ] **Step 1: Update UI test expectations**

In `src/ui/ui.test.tsx`, update the controller setup test copy expectations:

```ts
    expect(screen.getByText(/left stick to thrust and turn/i)).toBeInTheDocument()
    expect(screen.getByText(/right trigger to lift/i)).toBeInTheDocument()
    expect(screen.getByText(/left trigger to descend faster/i)).toBeInTheDocument()
```

Keep the Apple/macOS pairing guide assertion unchanged.

- [ ] **Step 2: Update controller setup copy**

In `src/ui/ControllerSetup.tsx`, replace the paragraph inside `.controller-guide` with:

```tsx
        <p>
          Use the official Apple/macOS pairing mode for your macOS version, pair it in Bluetooth settings, then press any
          face button so the browser can detect it. Use the left stick to thrust and turn, right trigger to lift, left
          trigger to descend faster, Start for pause, A to confirm, and B to go back.
        </p>
```

- [ ] **Step 3: Keep e2e setup copy assertion stable**

No e2e copy change is required if the heading remains `8BitDo SN30 Pro setup`. Verify `e2e/smoke.spec.ts` still contains:

```ts
  await expect(page.getByText('8BitDo SN30 Pro setup')).toBeVisible()
```

- [ ] **Step 4: Run UI tests**

Run:

```bash
npm run test -- src/ui/ui.test.tsx
```

Expected: `src/ui/ui.test.tsx` passes.

- [ ] **Step 5: Commit Task 7**

```bash
git add src/ui/ControllerSetup.tsx src/ui/ui.test.tsx e2e/smoke.spec.ts
git commit -m "docs: update controller flight guidance"
```

## Task 8: Full Verification And Browser Playtest Prep

**Files:**
- Modify only files that are needed to fix failures found by these checks.

- [ ] **Step 1: Run full unit and component tests**

Run:

```bash
npm run test
```

Expected: all Vitest files pass. The expected file count should include the new `src/scene/chaseCamera.test.ts`.

- [ ] **Step 2: Run typecheck**

Run:

```bash
npm run lint
```

Expected: TypeScript passes with no errors.

- [ ] **Step 3: Run browser smoke tests**

Run:

```bash
npm run test:e2e
```

Expected: all Playwright tests pass.

- [ ] **Step 4: Run production build**

Run:

```bash
npm run build
```

Expected: build passes. The existing Vite large chunk warning is acceptable for this prototype if no new build error appears.

- [ ] **Step 5: Start or reuse the local dev server**

Run:

```bash
npm run dev -- --port 5173
```

Expected: Vite serves the app at `http://127.0.0.1:5173/`. If port `5173` is already running this app, reuse it.

- [ ] **Step 6: Playtest with the SN30 Pro controller**

Use the in-app browser at `http://127.0.0.1:5173/`.

Playtest checklist:

- Start the game from the controller.
- Left stick up thrusts forward along bee heading.
- Left stick left/right turns the bee and the camera follows behind.
- Neutral left stick slows toward hover without meaningful always-forward drift.
- No trigger sinks after first flight input.
- Right trigger lifts or climbs.
- Left trigger descends faster than natural sink.
- The medium chase camera shows the bee, route, pollen, flowers, and obstacles.
- Pollen pickup still works.
- Hover delivery still works.
- Pause and resume still work from controller.

- [ ] **Step 7: Tune constants only if playtest shows a specific feel problem**

Use this tuning map:

- If turning feels sluggish, raise `BEE_TURN_RATE` by `0.2 * Math.PI`.
- If turning feels twitchy, lower `BEE_TURN_RATE` by `0.15 * Math.PI` or lower `BEE_TURN_ACCELERATION` by `2`.
- If the bee slides too long after release, raise `BEE_DRAG` by `1`.
- If forward thrust feels flat, raise `BEE_ACCELERATION` by `2`.
- If delivery is too hard, lower `BEE_NATURAL_SINK_SPEED` by `0.15` before changing flower radii.
- If the camera is too close, raise `BASE_DISTANCE` in `src/scene/chaseCamera.ts` by `0.5`.
- If the camera reads like the old high yard view, lower `BASE_HEIGHT` by `0.25`.

After any tuning change, rerun:

```bash
npm run test -- src/game/simulation.test.ts src/scene/chaseCamera.test.ts
npm run lint
```

- [ ] **Step 8: Commit final tuning or verification fixes**

If Task 8 required code changes, commit them:

```bash
git add src
git commit -m "fix: tune third person flight feel"
```

If Task 8 required no code changes, do not create an empty commit.

## Final Acceptance

Before marking the implementation complete:

- `npm run test` passes.
- `npm run lint` passes.
- `npm run test:e2e` passes.
- `npm run build` passes.
- In-app browser playtest confirms controller flight feels like piloting from behind the bee.
- Repo status is clean except for intentional untracked local artifacts created by the dev server or browser tooling.

import {
  BEE_ACCELERATION,
  BEE_ASCEND_SPEED,
  BEE_CAPACITY,
  BEE_DESCEND_SPEED,
  BEE_DRAG,
  BEE_INITIAL_HEADING,
  BEE_MAX_ALTITUDE,
  BEE_MAX_SPEED,
  BEE_MIN_ALTITUDE,
  BEE_REVERSE_SPEED,
  BEE_START_POSITION,
  BEE_TURN_ACCELERATION,
  BEE_TURN_DRAG,
  BEE_TURN_RATE,
  COLLISION_COOLDOWN_SECONDS,
  COLLISION_SPILL_AMOUNT,
  DELIVERY_SECONDS,
} from './constants'
import { backyardLevel } from './level'
import {
  add,
  clamp,
  clampHorizontalSpeed,
  clampVec3,
  distance,
  headingForward,
  insideAabb,
  lerp,
  normalizeMove,
  pushPointOutOfAabb,
  scale,
  wrapAngleRadians,
} from './math'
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
      heading: BEE_INITIAL_HEADING,
      turnRate: 0,
      assistedHover: true,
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
  if (paused && state.flow === 'playing') return { ...state, flow: 'paused' }
  if (!paused && state.flow === 'paused') return { ...state, flow: 'playing' }
  return state
}

function recordEvent(current: GameEvent | null, next: GameEvent): GameEvent {
  return current ?? next
}

function sameVec3(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): boolean {
  return a.x === b.x && a.y === b.y && a.z === b.z
}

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

export function updateGame(state: GameState, input: GameUpdateInput): GameState {
  if (input.actions.reset) return createInitialGameState()
  if (state.flow !== 'playing') return state.lastEvent ? { ...state, lastEvent: null } : state
  if (input.actions.pause) return { ...setPaused(state, true), lastEvent: null }

  const dt = Number.isFinite(input.dt) ? clamp(input.dt, 0, 0.05) : 0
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
  const verticalBlend = dt === 0 ? 0 : hasVerticalInput ? clamp(dt * BEE_ACCELERATION, 0, 1) : 1
  const desiredVerticalVelocity = input.actions.descend
    ? -BEE_DESCEND_SPEED
    : input.actions.ascend
      ? BEE_ASCEND_SPEED
      : 0
  const velocity = clampHorizontalSpeed(
    {
      x: lerp(state.bee.velocity.x, desiredHorizontalVelocity.x, horizontalBlend),
      y: lerp(state.bee.velocity.y, desiredVerticalVelocity, verticalBlend),
      z: lerp(state.bee.velocity.z, desiredHorizontalVelocity.z, horizontalBlend),
    },
    BEE_MAX_SPEED,
  )
  const maxBounds = {
    ...state.level.bounds.max,
    y: Math.min(state.level.bounds.max.y, BEE_MAX_ALTITUDE),
  }

  let bee = {
    ...state.bee,
    heading,
    turnRate,
    assistedHover,
    velocity,
    position: clampVec3(add(state.bee.position, scale(velocity, dt)), state.level.bounds.min, maxBounds),
    collisionCooldown: Math.max(0, state.bee.collisionCooldown - dt),
  }
  bee.position.y = clamp(bee.position.y, BEE_MIN_ALTITUDE, BEE_MAX_ALTITUDE)

  let level = state.level
  let score = state.score
  let lastEvent: GameEvent | null = null

  const hit = level.obstacles.find((obstacle) => insideAabb(bee.position, obstacle.position, obstacle.halfExtents))
  if (hit) {
    const canSpill = bee.collisionCooldown <= 0
    const spilled = canSpill ? Math.min(COLLISION_SPILL_AMOUNT, bee.carriedPollen) : 0
    bee = {
      ...bee,
      carriedPollen: bee.carriedPollen - spilled,
      turnRate: bee.turnRate * 0.25,
      collisionCooldown: canSpill ? COLLISION_COOLDOWN_SECONDS : bee.collisionCooldown,
      velocity: scale(bee.velocity, -0.28),
      position: clampVec3(
        pushPointOutOfAabb(bee.position, hit.position, hit.halfExtents, {
          min: state.level.bounds.min,
          max: maxBounds,
        }),
        state.level.bounds.min,
        maxBounds,
      ),
    }
    bee.position.y = clamp(bee.position.y, BEE_MIN_ALTITUDE, BEE_MAX_ALTITUDE)
    if (spilled > 0) {
      lastEvent = recordEvent(lastEvent, { type: 'collision-spill', obstacleId: hit.id, spilled })
    }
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
    lastEvent = recordEvent(lastEvent, { type: 'pollen-collected', pollenId: pollen.id, amount })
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
      lastEvent = recordEvent(lastEvent, { type: 'flower-completed', flowerId: flower.id, score: flower.score })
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
    const hasDeliveryProgress = level.flowers.some((flower) => flower.deliveryProgress !== 0)
    if (hasDeliveryProgress) {
      level = {
        ...level,
        flowers: level.flowers.map((flower) =>
          flower.deliveryProgress === 0 ? flower : { ...flower, deliveryProgress: 0 },
        ),
      }
    }
  }

  if (sameBee(bee, state.bee) && level === state.level && score === state.score && lastEvent === state.lastEvent) {
    return state
  }

  return { ...state, bee, level, score, lastEvent }
}

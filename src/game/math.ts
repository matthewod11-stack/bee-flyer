import type { Vec3 } from './types'

type Bounds3 = {
  min: Vec3
  max: Vec3
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function scale(v: Vec3, scalar: number): Vec3 {
  return { x: v.x * scalar, y: v.y * scalar, z: v.z * scalar }
}

export function lerp(current: number, target: number, amount: number): number {
  return current + (target - current) * amount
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

export function wrapAngleRadians(angle: number): number {
  if (!Number.isFinite(angle)) {
    return 0
  }

  const twoPi = Math.PI * 2
  const wrapped = ((((angle + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI
  return wrapped <= -Math.PI ? Math.PI : wrapped
}

export function headingForward(heading: number): { x: number; z: number } {
  const safeHeading = Number.isFinite(heading) ? heading : 0
  return {
    x: Math.sin(safeHeading),
    z: -Math.cos(safeHeading),
  }
}

export function normalizeMove(x: number, y: number): { x: number; y: number } {
  const safeX = Number.isFinite(x) ? clamp(x, -1, 1) : 0
  const safeY = Number.isFinite(y) ? clamp(y, -1, 1) : 0
  const magnitude = length2(safeX, safeY)
  if (magnitude <= 1) return { x: safeX, y: safeY }
  return { x: safeX / magnitude, y: safeY / magnitude }
}

export function clampHorizontalSpeed(v: Vec3, maxSpeed: number): Vec3 {
  const speed = Math.hypot(v.x, v.z)
  if (speed <= maxSpeed || speed === 0) return v

  const ratio = maxSpeed / speed
  return { ...v, x: v.x * ratio, z: v.z * ratio }
}

export function insideAabb(point: Vec3, center: Vec3, halfExtents: Vec3): boolean {
  return (
    Math.abs(point.x - center.x) <= halfExtents.x &&
    Math.abs(point.y - center.y) <= halfExtents.y &&
    Math.abs(point.z - center.z) <= halfExtents.z
  )
}

function distanceSquared(a: Vec3, b: Vec3): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2
}

export function pushPointOutOfAabb(
  point: Vec3,
  center: Vec3,
  halfExtents: Vec3,
  bounds?: Bounds3,
  epsilon = 0.001,
): Vec3 {
  if (!insideAabb(point, center, halfExtents)) return point

  const candidates = [
    { ...point, x: center.x - halfExtents.x - epsilon },
    { ...point, x: center.x + halfExtents.x + epsilon },
    { ...point, y: center.y - halfExtents.y - epsilon },
    { ...point, y: center.y + halfExtents.y + epsilon },
    { ...point, z: center.z - halfExtents.z - epsilon },
    { ...point, z: center.z + halfExtents.z + epsilon },
  ]
    .map((candidate) => (bounds ? clampVec3(candidate, bounds.min, bounds.max) : candidate))
    .filter((candidate) => !insideAabb(candidate, center, halfExtents))

  return candidates.reduce<Vec3 | null>((best, candidate) => {
    if (!best) return candidate
    return distanceSquared(candidate, point) < distanceSquared(best, point) ? candidate : best
  }, null) ?? point
}

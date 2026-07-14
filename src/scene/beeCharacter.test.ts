import { describe, expect, it } from 'vitest'
import type { BeeState } from '../game/types'
import { BEE_CHARACTER_PARTS, getBeeBodyPose, getBeeWingPose } from './beeCharacter'

function bee(overrides: Partial<BeeState> = {}): BeeState {
  return {
    position: { x: 0, y: 2, z: 0 },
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

describe('bee character', () => {
  it('defines readable honeybee anatomy for the player character', () => {
    const roles = new Set(BEE_CHARACTER_PARTS.map((part) => part.role))
    const ids = new Set(BEE_CHARACTER_PARTS.map((part) => part.id))

    expect(ids.size).toBe(BEE_CHARACTER_PARTS.length)
    expect(roles).toEqual(
      new Set(['abdomen', 'thorax', 'head', 'stripe', 'eye', 'antenna', 'leg', 'wing', 'pollen-basket']),
    )
  })

  it('flaps wings in normal motion and freezes them for reduced motion', () => {
    const first = getBeeWingPose(0.1, false)
    const later = getBeeWingPose(0.2, false)
    const reduced = getBeeWingPose(0.2, true)

    expect(first.leftZ).not.toBeCloseTo(later.leftZ)
    expect(first.rightZ).not.toBeCloseTo(later.rightZ)
    expect(reduced.leftZ).toBeCloseTo(-0.46)
    expect(reduced.rightZ).toBeCloseTo(0.46)
  })

  it('keeps whole-bee pose tied to flight state', () => {
    const pose = getBeeBodyPose(
      bee({
        heading: Math.PI / 2,
        turnRate: 1.2,
        velocity: { x: 4, y: 1, z: 0 },
      }),
      false,
    )

    expect(pose.yaw).toBeCloseTo(Math.PI / 2)
    expect(pose.bank).toBeLessThan(0)
    expect(pose.pitch).toBeLessThan(0)
  })

  it('uses a stable level pose for reduced motion', () => {
    const pose = getBeeBodyPose(
      bee({
        heading: Math.PI / 2,
        turnRate: 1.2,
        velocity: { x: 4, y: 1, z: 0 },
      }),
      true,
    )

    expect(pose.yaw).toBeCloseTo(Math.PI / 2)
    expect(pose.bank).toBe(0)
    expect(pose.pitch).toBe(0)
  })
})

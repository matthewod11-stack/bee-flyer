import { describe, expect, it } from 'vitest'
import type { BeeState } from '../game/types'
import { getChaseCameraFrame, getChaseCameraFrameInto, type ChaseCameraFrame } from './chaseCamera'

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

function expectFiniteFrame(frame: ChaseCameraFrame) {
  expect(Number.isFinite(frame.position.x)).toBe(true)
  expect(Number.isFinite(frame.position.y)).toBe(true)
  expect(Number.isFinite(frame.position.z)).toBe(true)
  expect(Number.isFinite(frame.lookAt.x)).toBe(true)
  expect(Number.isFinite(frame.lookAt.y)).toBe(true)
  expect(Number.isFinite(frame.lookAt.z)).toBe(true)
  expect(Number.isFinite(frame.followRate)).toBe(true)
}

function emptyFrame(): ChaseCameraFrame {
  return {
    position: { x: 0, y: 0, z: 0 },
    lookAt: { x: 0, y: 0, z: 0 },
    followRate: 0,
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

  it('uses heading instead of velocity direction for camera direction', () => {
    const frame = getChaseCameraFrame(
      bee({
        heading: Math.PI / 2,
        velocity: { x: 0, y: 0, z: -20 },
      }),
      1,
    )

    expect(frame.position.x).toBeLessThan(0)
    expect(Math.abs(frame.position.z)).toBeLessThan(0.001)
    expect(frame.lookAt.x).toBeGreaterThan(0)
  })

  it('defaults non-finite camera sensitivity to the middle follow rate', () => {
    const expectedDefaultFollowRate = 6.35

    for (const cameraSensitivity of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const frame = getChaseCameraFrame(bee(), cameraSensitivity)

      expectFiniteFrame(frame)
      expect(frame.followRate).toBeCloseTo(expectedDefaultFollowRate)
    }
  })

  it('keeps non-finite velocity components from producing invalid frame values', () => {
    const frame = getChaseCameraFrame(bee({ velocity: { x: Number.NaN, y: 0, z: 3 } }), 1)

    expectFiniteFrame(frame)
  })

  it('treats non-finite horizontal speed as no pullback', () => {
    const frame = getChaseCameraFrame(bee({ velocity: { x: Number.POSITIVE_INFINITY, y: 0, z: 0 } }), 1)

    expectFiniteFrame(frame)
    expect(frame.position.z).toBeCloseTo(5.8)
  })

  it('maps camera sensitivity to the supported follow-rate range', () => {
    const low = getChaseCameraFrame(bee(), -10)
    const base = getChaseCameraFrame(bee(), 1)
    const high = getChaseCameraFrame(bee(), 10)

    expect(low.followRate).toBeCloseTo(4.2)
    expect(base.followRate).toBeCloseTo(6.35)
    expect(high.followRate).toBeCloseTo(8.5)
  })

  it('writes camera frame values into an existing output object', () => {
    const out = emptyFrame()

    const returned = getChaseCameraFrameInto(bee({ heading: Math.PI / 2 }), 1, out)

    expect(returned).toBe(out)
    expectFiniteFrame(out)
    expect(out.position.x).toBeLessThan(0)
    expect(Math.abs(out.position.z)).toBeLessThan(0.001)
    expect(out.lookAt.x).toBeGreaterThan(0)
  })
})

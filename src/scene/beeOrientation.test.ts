import { describe, expect, it } from 'vitest'
import { flightHeadingToBeeYaw } from './beeOrientation'

describe('bee orientation', () => {
  it('converts flight heading into bee mesh yaw', () => {
    expect(flightHeadingToBeeYaw(0)).toBeCloseTo(Math.PI)
    expect(flightHeadingToBeeYaw(Math.PI / 2)).toBeCloseTo(Math.PI / 2)
    expect(flightHeadingToBeeYaw(Math.PI)).toBeCloseTo(0)
  })

  it('falls back to north-facing bee mesh yaw for non-finite headings', () => {
    for (const heading of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(flightHeadingToBeeYaw(heading)).toBeCloseTo(Math.PI)
    }
  })
})

import type { BeeState } from '../game/types'
import { flightHeadingToBeeYaw } from './beeOrientation'

export type BeeCharacterPartRole =
  | 'abdomen'
  | 'thorax'
  | 'head'
  | 'stripe'
  | 'eye'
  | 'antenna'
  | 'leg'
  | 'wing'
  | 'pollen-basket'

export type BeeCharacterPart = {
  id: string
  role: BeeCharacterPartRole
}

export type BeeWingPose = {
  leftZ: number
  rightZ: number
  leftY: number
  rightY: number
}

export type BeeBodyPose = {
  pitch: number
  yaw: number
  bank: number
}

export const BEE_CHARACTER_PARTS: BeeCharacterPart[] = [
  { id: 'abdomen', role: 'abdomen' },
  { id: 'thorax', role: 'thorax' },
  { id: 'head', role: 'head' },
  { id: 'abdomen-front-stripe', role: 'stripe' },
  { id: 'abdomen-mid-stripe', role: 'stripe' },
  { id: 'abdomen-rear-stripe', role: 'stripe' },
  { id: 'left-eye', role: 'eye' },
  { id: 'right-eye', role: 'eye' },
  { id: 'left-antenna', role: 'antenna' },
  { id: 'right-antenna', role: 'antenna' },
  { id: 'left-front-leg', role: 'leg' },
  { id: 'right-front-leg', role: 'leg' },
  { id: 'left-mid-leg', role: 'leg' },
  { id: 'right-mid-leg', role: 'leg' },
  { id: 'left-rear-leg', role: 'leg' },
  { id: 'right-rear-leg', role: 'leg' },
  { id: 'left-wing', role: 'wing' },
  { id: 'right-wing', role: 'wing' },
  { id: 'left-pollen-basket', role: 'pollen-basket' },
  { id: 'right-pollen-basket', role: 'pollen-basket' },
]

export function getBeeWingPose(elapsedTime: number, reducedMotion: boolean): BeeWingPose {
  if (reducedMotion) {
    return {
      leftZ: -0.46,
      rightZ: 0.46,
      leftY: 0.16,
      rightY: -0.16,
    }
  }

  const primaryFlap = Math.sin(elapsedTime * 46) * 0.48
  const secondaryFlutter = Math.sin(elapsedTime * 91) * 0.08
  const liftTwist = Math.cos(elapsedTime * 37) * 0.08

  return {
    leftZ: -0.52 + primaryFlap + secondaryFlutter,
    rightZ: 0.52 - primaryFlap - secondaryFlutter,
    leftY: 0.18 + liftTwist,
    rightY: -0.18 - liftTwist,
  }
}

export function getBeeBodyPose(bee: BeeState, reducedMotion: boolean): BeeBodyPose {
  const yaw = flightHeadingToBeeYaw(bee.heading)

  if (reducedMotion) {
    return { pitch: 0, yaw, bank: 0 }
  }

  const forwardSpeed = Math.hypot(bee.velocity.x, bee.velocity.z)
  const pitchFromForward = -Math.min(0.22, forwardSpeed * 0.018)
  const pitchFromVertical = -bee.velocity.y * 0.025

  return {
    pitch: pitchFromForward + pitchFromVertical,
    yaw,
    bank: -bee.turnRate * 0.18,
  }
}

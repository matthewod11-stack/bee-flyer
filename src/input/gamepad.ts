import type { InputActions } from '../game/types'
import { createEmptyActions } from './actions'

const DEADZONE = 0.18
const STATUS_PRECISION = 100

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

export function applyDeadzone(value: number): number {
  if (!Number.isFinite(value) || Math.abs(value) <= DEADZONE) {
    return 0
  }

  const sign = Math.sign(value)
  return Math.max(-1, Math.min(1, sign * ((Math.abs(value) - DEADZONE) / (1 - DEADZONE))))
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

function buttonPressed(gamepad: Gamepad, index: number): boolean {
  const button = gamepad.buttons[index]
  const value = button?.value ?? 0
  return Boolean(button?.pressed || (Number.isFinite(value) && value > 0.5))
}

function normalizeStatusValue(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }

  const clamped = Math.max(-1, Math.min(1, value))
  return Math.round(clamped * STATUS_PRECISION) / STATUS_PRECISION
}

export function mapStandardGamepad(gamepad: Gamepad): GamepadMappingResult {
  const actions = createEmptyActions()
  actions.move = {
    x: applyDeadzone(gamepad.axes[0] ?? 0),
    y: applyDeadzone(-(gamepad.axes[1] ?? 0)),
  }
  actions.ascend = buttonPressed(gamepad, 7)
  actions.descend = buttonPressed(gamepad, 6)
  actions.pause = buttonPressed(gamepad, 9)
  actions.confirm = buttonPressed(gamepad, 0)
  actions.back = buttonPressed(gamepad, 1)

  return {
    actions,
    status: {
      connected: gamepad.connected,
      id: gamepad.id,
      mapping: gamepad.mapping,
      index: gamepad.index,
      axes: Array.from(gamepad.axes, normalizeStatusValue),
      buttons: Array.from(gamepad.buttons, (button) => normalizeStatusValue(button?.value ?? 0)),
    },
  }
}

export function pollFirstGamepad(getGamepads?: () => readonly (Gamepad | null)[]): GamepadMappingResult {
  const gamepads = getGamepads?.() ?? []
  const gamepad = Array.from(gamepads).find((candidate): candidate is Gamepad => Boolean(candidate?.connected))

  if (!gamepad) {
    return {
      actions: createEmptyActions(),
      status: emptyControllerStatus(),
    }
  }

  return mapStandardGamepad(gamepad)
}

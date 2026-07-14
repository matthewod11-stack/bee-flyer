import type { InputActions } from '../game/types'
import { createEmptyActions } from './actions'

export { createEmptyActions } from './actions'

export type KeyboardEventLike = {
  code: string
  pressed: boolean
}

export type KeyboardCommand = 'pause' | 'confirm' | 'back' | 'reset'

export type KeyboardState = {
  pressedKeys: ReadonlySet<string>
  actions: InputActions
}

const MOVE_UP_CODES = new Set(['KeyW', 'ArrowUp'])
const MOVE_DOWN_CODES = new Set(['KeyS', 'ArrowDown'])
const MOVE_LEFT_CODES = new Set(['KeyA', 'ArrowLeft'])
const MOVE_RIGHT_CODES = new Set(['KeyD', 'ArrowRight'])
const DESCEND_CODES = new Set(['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight'])
const ASCEND_CODES = new Set(['Space'])
const PAUSE_CODES = new Set(['Escape'])
const CONFIRM_CODES = new Set(['Enter'])
const BACK_CODES = new Set(['Backspace'])
const RESET_CODES = new Set(['KeyR'])

const MAPPED_CODES = new Set([
  ...MOVE_UP_CODES,
  ...MOVE_DOWN_CODES,
  ...MOVE_LEFT_CODES,
  ...MOVE_RIGHT_CODES,
  ...DESCEND_CODES,
  ...ASCEND_CODES,
  ...PAUSE_CODES,
  ...CONFIRM_CODES,
  ...BACK_CODES,
  ...RESET_CODES,
])

function hasAny(pressedKeys: ReadonlySet<string>, codes: ReadonlySet<string>): boolean {
  return Array.from(codes).some((code) => pressedKeys.has(code))
}

export function isMappedKeyboardCode(code: string): boolean {
  return MAPPED_CODES.has(code)
}

export function keyboardCommandForCode(code: string): KeyboardCommand | null {
  if (PAUSE_CODES.has(code)) {
    return 'pause'
  }
  if (CONFIRM_CODES.has(code)) {
    return 'confirm'
  }
  if (BACK_CODES.has(code)) {
    return 'back'
  }
  if (RESET_CODES.has(code)) {
    return 'reset'
  }
  return null
}

export function actionsFromPressedKeys(pressedKeys: ReadonlySet<string>): InputActions {
  const actions = createEmptyActions()
  actions.move = {
    x: Number(hasAny(pressedKeys, MOVE_RIGHT_CODES)) - Number(hasAny(pressedKeys, MOVE_LEFT_CODES)),
    y: Number(hasAny(pressedKeys, MOVE_UP_CODES)) - Number(hasAny(pressedKeys, MOVE_DOWN_CODES)),
  }
  actions.ascend = hasAny(pressedKeys, ASCEND_CODES)
  actions.descend = hasAny(pressedKeys, DESCEND_CODES)
  actions.pause = hasAny(pressedKeys, PAUSE_CODES)
  actions.confirm = hasAny(pressedKeys, CONFIRM_CODES)
  actions.back = hasAny(pressedKeys, BACK_CODES)
  actions.reset = hasAny(pressedKeys, RESET_CODES)
  return actions
}

export function createKeyboardState(): KeyboardState {
  return {
    pressedKeys: new Set<string>(),
    actions: createEmptyActions(),
  }
}

export function keyboardReducer(state: KeyboardState, event: KeyboardEventLike): KeyboardState {
  if (!isMappedKeyboardCode(event.code)) {
    return state
  }

  const pressedKeys = new Set(state.pressedKeys)

  if (event.pressed) {
    pressedKeys.add(event.code)
  } else {
    pressedKeys.delete(event.code)
  }

  return {
    pressedKeys,
    actions: actionsFromPressedKeys(pressedKeys),
  }
}

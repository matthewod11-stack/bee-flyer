import type { InputActions } from '../game/types'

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

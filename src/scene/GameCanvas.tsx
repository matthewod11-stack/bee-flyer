import { Canvas } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import type { GameState, InputActions } from '../game/types'
import { GameScene } from './GameScene'

type GameCanvasProps = {
  state: GameState
  actionsRef: MutableRefObject<InputActions>
  onStateChange: (state: GameState) => void
  cameraSensitivity?: number
  reducedMotion?: boolean
  debug?: boolean
}

export function GameCanvas({
  state,
  actionsRef,
  onStateChange,
  cameraSensitivity = 1,
  reducedMotion = false,
  debug = false,
}: GameCanvasProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 4, 10], fov: 58, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <GameScene
        state={state}
        actionsRef={actionsRef}
        onStateChange={onStateChange}
        cameraSensitivity={cameraSensitivity}
        reducedMotion={reducedMotion}
        debug={debug}
      />
    </Canvas>
  )
}

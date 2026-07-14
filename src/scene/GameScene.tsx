import { Environment, Sky } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useRef, type MutableRefObject } from 'react'
import { updateGame } from '../game/simulation'
import type { GameState, InputActions } from '../game/types'
import { BackyardBlockout } from './BackyardBlockout'
import { Bee } from './Bee'
import { CameraRig } from './CameraRig'
import { Collectibles } from './Collectibles'
import { DebugScene } from './DebugScene'
import { YardDressing } from './YardDressing'

const HUD_PUBLISH_INTERVAL = 0.1

type GameSceneProps = {
  state: GameState
  actionsRef: MutableRefObject<InputActions>
  onStateChange: (state: GameState) => void
  cameraSensitivity: number
  reducedMotion: boolean
  debug: boolean
}

function shouldPublishState(next: GameState, lastPublished: GameState, elapsedTime: number, lastPublishTime: number) {
  if (
    next.flow !== lastPublished.flow ||
    next.score !== lastPublished.score ||
    next.bee.carriedPollen !== lastPublished.bee.carriedPollen ||
    next.bee.capacity !== lastPublished.bee.capacity ||
    next.lastEvent !== lastPublished.lastEvent
  ) {
    return true
  }

  return next.level !== lastPublished.level && elapsedTime - lastPublishTime >= HUD_PUBLISH_INTERVAL
}

export function GameScene({
  state,
  actionsRef,
  onStateChange,
  cameraSensitivity,
  reducedMotion,
  debug,
}: GameSceneProps) {
  const stateRef = useRef(state)
  const lastPublishedRef = useRef(state)
  const lastPublishTimeRef = useRef(0)

  if (state !== stateRef.current && state !== lastPublishedRef.current) {
    stateRef.current = state
    lastPublishedRef.current = state
  }

  useFrame(({ clock }, delta) => {
    const next = updateGame(stateRef.current, { dt: delta, actions: actionsRef.current })
    if (next !== stateRef.current) {
      stateRef.current = next

      if (shouldPublishState(next, lastPublishedRef.current, clock.elapsedTime, lastPublishTimeRef.current)) {
        lastPublishedRef.current = next
        lastPublishTimeRef.current = clock.elapsedTime
        onStateChange(next)
      }
    }
  })

  return (
    <>
      <color attach="background" args={['#cfe4ec']} />
      <fog attach="fog" args={['#cfe4ec', 24, 54]} />
      <Sky sunPosition={[4, 9, 3]} turbidity={4.2} rayleigh={1.9} />
      <hemisphereLight color="#f7f2d6" groundColor="#6f5a43" intensity={0.55} />
      <ambientLight intensity={0.34} />
      <directionalLight castShadow position={[6, 11, 4]} intensity={2.85} shadow-mapSize={[2048, 2048]} />
      <Suspense fallback={null}>
        <Environment preset="park" />
      </Suspense>
      <BackyardBlockout level={state.level} />
      <YardDressing level={state.level} />
      <Collectibles level={state.level} />
      <Bee stateRef={stateRef} reducedMotion={reducedMotion} />
      <CameraRig stateRef={stateRef} cameraSensitivity={cameraSensitivity} reducedMotion={reducedMotion} />
      {debug ? <DebugScene state={state} /> : null}
    </>
  )
}

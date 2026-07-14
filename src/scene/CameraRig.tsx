import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, type MutableRefObject } from 'react'
import { Vector3 } from 'three'
import type { GameState } from '../game/types'
import { getChaseCameraFrameInto, type ChaseCameraFrame } from './chaseCamera'

type CameraRigProps = {
  stateRef: MutableRefObject<GameState>
  cameraSensitivity: number
  reducedMotion: boolean
}

export function CameraRig({ stateRef, cameraSensitivity, reducedMotion }: CameraRigProps) {
  const { camera } = useThree()
  const cameraFrame = useMemo<ChaseCameraFrame>(
    () => ({
      position: { x: 0, y: 0, z: 0 },
      lookAt: { x: 0, y: 0, z: 0 },
      followRate: 0,
    }),
    [],
  )
  const desiredPosition = useMemo(() => new Vector3(), [])
  const lookAtTarget = useMemo(() => new Vector3(), [])

  useFrame((_, delta) => {
    const frame = getChaseCameraFrameInto(stateRef.current.bee, cameraSensitivity, cameraFrame)
    const followRate = reducedMotion ? 12 : frame.followRate

    desiredPosition.set(frame.position.x, frame.position.y, frame.position.z)
    lookAtTarget.set(frame.lookAt.x, frame.lookAt.y, frame.lookAt.z)

    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * followRate))
    camera.lookAt(lookAtTarget)
  })

  return null
}

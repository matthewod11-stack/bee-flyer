import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { DoubleSide, Group, type Mesh, type Object3D } from 'three'
import type { GameState } from '../game/types'
import { BEE_GLTF_PATH } from './beeAsset'
import { getBeeBodyPose, getBeeWingPose } from './beeCharacter'

type BeeProps = {
  stateRef: MutableRefObject<GameState>
  reducedMotion: boolean
}

type BeeAnimatedRefs = {
  leftWingRef: MutableRefObject<Object3D | null>
  rightWingRef: MutableRefObject<Object3D | null>
  pollenGlowRef: MutableRefObject<Object3D | null>
}

function BeeGltfModel({ leftWingRef, rightWingRef, pollenGlowRef }: BeeAnimatedRefs) {
  const gltf = useGLTF(BEE_GLTF_PATH)
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene])

  useEffect(() => {
    const leftWing = model.getObjectByName('Bee_LeftWing')
    const rightWing = model.getObjectByName('Bee_RightWing')
    const leftPollen = model.getObjectByName('Bee_LeftPollenBasket')
    const rightPollen = model.getObjectByName('Bee_RightPollenBasket')
    const pollenRoot = new Group()

    pollenRoot.name = 'Bee_PollenPulse_Root'
    if (leftPollen) pollenRoot.attach(leftPollen)
    if (rightPollen) pollenRoot.attach(rightPollen)
    model.add(pollenRoot)

    model.traverse((object) => {
      const mesh = object as Mesh
      if (mesh.isMesh) {
        mesh.castShadow = true
        mesh.receiveShadow = false
      }
    })

    leftWingRef.current = leftWing ?? null
    rightWingRef.current = rightWing ?? null
    pollenGlowRef.current = pollenRoot

    return () => {
      if (leftWingRef.current === leftWing) leftWingRef.current = null
      if (rightWingRef.current === rightWing) rightWingRef.current = null
      if (pollenGlowRef.current === pollenRoot) pollenGlowRef.current = null
    }
  }, [leftWingRef, model, pollenGlowRef, rightWingRef])

  return <primitive object={model} />
}

function ProceduralBeeFallback({ leftWingRef, rightWingRef, pollenGlowRef }: BeeAnimatedRefs) {
  return (
    <>
      <mesh castShadow position={[0, -0.01, -0.18]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.92, 1.18]}>
        <capsuleGeometry args={[0.4, 0.82, 10, 24]} />
        <meshStandardMaterial color="#d79a21" roughness={0.5} metalness={0.02} />
      </mesh>

      <mesh castShadow position={[0, 0.06, 0.48]} scale={[0.72, 0.58, 0.62]}>
        <sphereGeometry args={[0.62, 24, 16]} />
        <meshStandardMaterial color="#3a2c1a" roughness={0.82} />
      </mesh>

      <mesh castShadow position={[0, 0.08, 0.97]} scale={[0.72, 0.62, 0.68]}>
        <sphereGeometry args={[0.42, 24, 16]} />
        <meshStandardMaterial color="#241b14" roughness={0.64} />
      </mesh>

      {[-0.52, -0.23, 0.08].map((z, index) => (
        <mesh key={`abdomen-stripe-${index}`} castShadow position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.39 - index * 0.025, 0.055, 8, 32]} />
          <meshStandardMaterial color="#1d1710" roughness={0.58} />
        </mesh>
      ))}

      <mesh castShadow position={[0, -0.03, -0.73]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
        <coneGeometry args={[0.26, 0.34, 18]} />
        <meshStandardMaterial color="#1d1710" roughness={0.62} />
      </mesh>

      <mesh castShadow position={[-0.18, 0.15, 1.26]} scale={[0.68, 0.86, 0.34]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#090806" roughness={0.18} metalness={0.08} />
      </mesh>
      <mesh castShadow position={[0.18, 0.15, 1.26]} scale={[0.68, 0.86, 0.34]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#090806" roughness={0.18} metalness={0.08} />
      </mesh>

      <mesh position={[-0.2, 0.21, 1.34]} rotation={[0.72, 0, -0.46]}>
        <cylinderGeometry args={[0.014, 0.018, 0.46, 7]} />
        <meshStandardMaterial color="#17110c" roughness={0.7} />
      </mesh>
      <mesh position={[0.2, 0.21, 1.34]} rotation={[0.72, 0, 0.46]}>
        <cylinderGeometry args={[0.014, 0.018, 0.46, 7]} />
        <meshStandardMaterial color="#17110c" roughness={0.7} />
      </mesh>
      <mesh position={[-0.31, 0.39, 1.49]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#17110c" roughness={0.7} />
      </mesh>
      <mesh position={[0.31, 0.39, 1.49]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#17110c" roughness={0.7} />
      </mesh>

      {[
        [-0.34, -0.22, 0.58, 0.94],
        [0.34, -0.22, 0.58, -0.94],
        [-0.4, -0.24, 0.18, 1.12],
        [0.4, -0.24, 0.18, -1.12],
        [-0.34, -0.22, -0.22, 0.82],
        [0.34, -0.22, -0.22, -0.82],
      ].map(([x, y, z, roll], index) => (
        <mesh key={`leg-${index}`} position={[x, y, z]} rotation={[0.24, 0, roll]}>
          <cylinderGeometry args={[0.018, 0.025, 0.58, 6]} />
          <meshStandardMaterial color="#17110c" roughness={0.74} />
        </mesh>
      ))}

      <group ref={pollenGlowRef as MutableRefObject<Group | null>}>
        <mesh castShadow position={[-0.32, -0.17, -0.3]} scale={[0.72, 0.62, 0.82]}>
          <sphereGeometry args={[0.12, 12, 8]} />
          <meshStandardMaterial color="#ffd35c" emissive="#d28a10" emissiveIntensity={0.45} roughness={0.42} />
        </mesh>
        <mesh castShadow position={[0.32, -0.17, -0.3]} scale={[0.72, 0.62, 0.82]}>
          <sphereGeometry args={[0.12, 12, 8]} />
          <meshStandardMaterial color="#ffd35c" emissive="#d28a10" emissiveIntensity={0.45} roughness={0.42} />
        </mesh>
      </group>

      <group ref={leftWingRef as MutableRefObject<Group | null>} position={[-0.32, 0.36, 0.36]} rotation={[0.18, 0.18, -0.52]}>
        <mesh scale={[0.7, 0.035, 0.42]}>
          <sphereGeometry args={[1, 20, 10]} />
          <meshStandardMaterial
            color="#e8fbff"
            transparent
            opacity={0.45}
            roughness={0.18}
            metalness={0.02}
            side={DoubleSide}
          />
        </mesh>
        <mesh position={[-0.04, 0, -0.08]} scale={[0.5, 0.018, 0.28]}>
          <sphereGeometry args={[1, 16, 8]} />
          <meshStandardMaterial color="#bfe9f5" transparent opacity={0.22} roughness={0.22} side={DoubleSide} />
        </mesh>
      </group>

      <group ref={rightWingRef as MutableRefObject<Group | null>} position={[0.32, 0.36, 0.36]} rotation={[0.18, -0.18, 0.52]}>
        <mesh scale={[0.7, 0.035, 0.42]}>
          <sphereGeometry args={[1, 20, 10]} />
          <meshStandardMaterial
            color="#e8fbff"
            transparent
            opacity={0.45}
            roughness={0.18}
            metalness={0.02}
            side={DoubleSide}
          />
        </mesh>
        <mesh position={[0.04, 0, -0.08]} scale={[0.5, 0.018, 0.28]}>
          <sphereGeometry args={[1, 16, 8]} />
          <meshStandardMaterial color="#bfe9f5" transparent opacity={0.22} roughness={0.22} side={DoubleSide} />
        </mesh>
      </group>
    </>
  )
}

export function Bee({ stateRef, reducedMotion }: BeeProps) {
  const groupRef = useRef<Group | null>(null)
  const leftWingRef = useRef<Object3D | null>(null)
  const rightWingRef = useRef<Object3D | null>(null)
  const pollenGlowRef = useRef<Object3D | null>(null)
  const initialPosition = stateRef.current.bee.position

  useFrame(({ clock }) => {
    const bee = stateRef.current.bee
    const wingPose = getBeeWingPose(clock.elapsedTime, reducedMotion)

    if (leftWingRef.current) {
      leftWingRef.current.rotation.z = wingPose.leftZ
      leftWingRef.current.rotation.y = wingPose.leftY
    }

    if (rightWingRef.current) {
      rightWingRef.current.rotation.z = wingPose.rightZ
      rightWingRef.current.rotation.y = wingPose.rightY
    }

    if (pollenGlowRef.current) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 7) * 0.08
      pollenGlowRef.current.scale.setScalar(pulse)
    }

    if (groupRef.current) {
      const pose = getBeeBodyPose(bee, reducedMotion)

      groupRef.current.position.set(bee.position.x, bee.position.y, bee.position.z)
      groupRef.current.rotation.set(pose.pitch, pose.yaw, pose.bank)
    }
  })

  return (
    <group ref={groupRef} position={[initialPosition.x, initialPosition.y, initialPosition.z]} scale={0.62}>
      <Suspense fallback={<ProceduralBeeFallback leftWingRef={leftWingRef} rightWingRef={rightWingRef} pollenGlowRef={pollenGlowRef} />}>
        <BeeGltfModel leftWingRef={leftWingRef} rightWingRef={rightWingRef} pollenGlowRef={pollenGlowRef} />
      </Suspense>
    </group>
  )
}

useGLTF.preload(BEE_GLTF_PATH)

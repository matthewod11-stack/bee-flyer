import type { BackyardLevel } from '../game/types'
import { YardAssetModel } from './YardAsset'
import { yardDressingPlacements } from './yardVisualLayout'

type YardDressingProps = {
  level: BackyardLevel
}

type GroundOvalSpec = {
  id: string
  position: [number, number]
  scale: [number, number]
  color: string
  opacity?: number
}

type PlantSpec = {
  id: string
  position: [number, number, number]
  color: string
  height?: number
  scale?: number
}

const groundOvals: GroundOvalSpec[] = [
  { id: 'pool-left-bed', position: [-10.5, -4.4], scale: [3.4, 2.35], color: '#314f31' },
  { id: 'shed-back-bed', position: [-6.9, -8.15], scale: [3.65, 1.45], color: '#3a4f32' },
  { id: 'deck-front-bed', position: [9.8, -3.75], scale: [2.8, 1.75], color: '#365437' },
  { id: 'sage-side-bed', position: [11.4, 4.35], scale: [2.15, 2.35], color: '#384f35' },
  { id: 'poppy-corner-bed', position: [-10.7, 8.45], scale: [2.65, 2.0], color: '#4f3a2b' },
  { id: 'pergola-planter-bed', position: [3.4, 8.35], scale: [2.55, 1.15], color: '#3d5137' },
  { id: 'side-meadow-bed', position: [12.35, -0.4], scale: [1.05, 4.8], color: '#46593a', opacity: 0.82 },
]

const grassTufts = [
  [-12.2, 0.05, -5.8, 1.2, '#5f823d'],
  [-11.4, 0.05, -3.4, 0.9, '#719346'],
  [-9.7, 0.05, -5.1, 1.05, '#496d38'],
  [-7.9, 0.05, -8.9, 0.9, '#5d7e3f'],
  [-5.5, 0.05, -8.6, 0.95, '#6f8e45'],
  [5.3, 0.05, -7.5, 0.9, '#5f823d'],
  [6.6, 0.05, -6.25, 1.05, '#718f47'],
  [9.8, 0.05, -4.7, 1.0, '#4c7139'],
  [12.1, 0.05, -2.8, 0.9, '#5f823d'],
  [12.4, 0.05, 1.6, 0.95, '#668b42'],
  [11.1, 0.05, 5.6, 1.05, '#4d7139'],
  [9.2, 0.05, 5.1, 0.88, '#78994b'],
  [-10.7, 0.05, 7.2, 1.05, '#4f7439'],
  [-12.1, 0.05, 8.9, 0.95, '#628541'],
  [1.9, 0.05, 8.7, 0.82, '#6d8e48'],
  [4.0, 0.05, 8.95, 0.85, '#527640'],
] as const

const flowerAccents: PlantSpec[] = [
  { id: 'poppy-accent-a', position: [-11.15, 0.05, 8.1], color: '#f0a436', height: 0.68, scale: 0.8 },
  { id: 'poppy-accent-b', position: [-9.7, 0.05, 8.95], color: '#f7c34a', height: 0.58, scale: 0.75 },
  { id: 'sage-accent-a', position: [10.9, 0.05, 3.55], color: '#9a7ad7', height: 0.98, scale: 0.88 },
  { id: 'sage-accent-b', position: [12.0, 0.05, 4.95], color: '#746fd6', height: 0.9, scale: 0.76 },
  { id: 'buckwheat-accent-a', position: [-8.5, 0.05, -7.55], color: '#efe6c8', height: 0.72, scale: 0.82 },
  { id: 'buckwheat-accent-b', position: [-7.25, 0.05, -8.0], color: '#fff1ca', height: 0.64, scale: 0.72 },
  { id: 'lupine-accent-a', position: [5.55, 0.05, -7.2], color: '#7f8bdc', height: 0.92, scale: 0.82 },
  { id: 'lupine-accent-b', position: [6.7, 0.05, -6.55], color: '#596fc5', height: 0.78, scale: 0.72 },
  { id: 'pergola-vine-a', position: [3.3, 0.08, 8.15], color: '#f4d85b', height: 1.05, scale: 0.72 },
  { id: 'pergola-vine-b', position: [4.3, 0.08, 8.55], color: '#f2b75c', height: 0.92, scale: 0.65 },
]

const pebbles = [
  [-12.4, 0.055, -4.2, 0.12, '#b9ab91'],
  [-11.8, 0.055, -6.2, 0.09, '#d4c6aa'],
  [-8.9, 0.055, -8.7, 0.1, '#a99a80'],
  [6.1, 0.055, -6.9, 0.1, '#c8bca4'],
  [10.7, 0.055, -4.2, 0.12, '#b3a58d'],
  [12.0, 0.055, 3.7, 0.1, '#d3c4a7'],
  [-10.2, 0.055, 7.4, 0.1, '#a99a80'],
  [-12.0, 0.055, 9.3, 0.12, '#d4c6aa'],
] as const

const steppingStones = [
  [-4.2, 0.045, 3.9, 0.95, 0.55, 0.1],
  [-2.25, 0.045, 4.75, 0.92, 0.52, -0.15],
  [-0.25, 0.045, 5.35, 0.98, 0.56, 0.08],
  [1.85, 0.045, 5.95, 0.92, 0.5, -0.1],
  [3.9, 0.045, 6.45, 0.9, 0.5, 0.14],
] as const

function GroundOval({ position, scale, color, opacity = 1 }: GroundOvalSpec) {
  return (
    <mesh receiveShadow position={[position[0], 0.03, position[1]]} rotation={[-Math.PI / 2, 0, 0]} scale={[scale[0], scale[1], 1]}>
      <circleGeometry args={[1, 42]} />
      <meshStandardMaterial color={color} roughness={0.96} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  )
}

function GrassTuft({ position, scale, color }: { position: [number, number, number]; scale: number; color: string }) {
  const blades = [
    [-0.14, -0.04, 0.36, -0.22],
    [0, 0, 0.46, 0.08],
    [0.13, 0.03, 0.4, 0.2],
    [-0.03, 0.13, 0.32, -0.1],
  ] as const

  return (
    <group position={position} scale={scale}>
      {blades.map(([x, z, height, lean], index) => (
        <mesh key={`grass-blade-${index}`} castShadow position={[x, height / 2, z]} rotation={[0, index * 0.75, lean]}>
          <boxGeometry args={[0.05, height, 0.035]} />
          <meshStandardMaterial color={color} roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}

function BloomSprig({ position, color, height = 0.8, scale = 1 }: PlantSpec) {
  const blooms = [
    [0, 0, 1],
    [0.1, -0.06, 0.88],
    [-0.1, 0.05, 0.82],
  ] as const

  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.026, 0.04, height, 7]} />
        <meshStandardMaterial color="#426f3a" roughness={0.84} />
      </mesh>
      <mesh castShadow position={[-0.12, height * 0.42, 0.06]} rotation={[0.12, 0, -0.65]} scale={[0.18, 0.035, 0.1]}>
        <sphereGeometry args={[1, 10, 6]} />
        <meshStandardMaterial color="#5b823e" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.13, height * 0.5, -0.05]} rotation={[0.12, 0, 0.65]} scale={[0.16, 0.035, 0.1]}>
        <sphereGeometry args={[1, 10, 6]} />
        <meshStandardMaterial color="#71964d" roughness={0.9} />
      </mesh>
      {blooms.map(([x, z, yScale], index) => (
        <mesh key={`bloom-${index}`} castShadow position={[x, height * yScale, z]} scale={[1, 0.78, 1]}>
          <sphereGeometry args={[0.105, 10, 8]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.08} roughness={0.62} />
        </mesh>
      ))}
    </group>
  )
}

export function YardDressing({ level }: YardDressingProps) {
  const width = level.bounds.max.x - level.bounds.min.x
  const depth = level.bounds.max.z - level.bounds.min.z

  return (
    <group>
      {yardDressingPlacements.map((placement) => (
        <YardAssetModel
          key={placement.id}
          asset={placement.asset}
          position={[placement.position.x, placement.position.y, placement.position.z]}
          rotationY={placement.rotationY}
          scale={placement.scale}
        />
      ))}

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 1]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#80694e" roughness={0.96} />
      </mesh>

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[-5.3, 0.025, 3.3]}>
        <planeGeometry args={[8.8, 6.6]} />
        <meshStandardMaterial color="#5f7046" roughness={0.97} />
      </mesh>

      {groundOvals.map((oval) => (
        <GroundOval key={oval.id} {...oval} />
      ))}

      {steppingStones.map(([x, y, z, sx, sz, rotation], index) => (
        <mesh key={`stepping-stone-${index}`} receiveShadow position={[x, y, z]} rotation={[-Math.PI / 2, 0, rotation]} scale={[sx, sz, 1]}>
          <circleGeometry args={[1, 28]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#c6baa2' : '#b8ab92'} roughness={0.88} />
        </mesh>
      ))}

      {grassTufts.map(([x, y, z, scale, color], index) => (
        <GrassTuft key={`grass-tuft-${index}`} position={[x, y, z]} scale={scale} color={color} />
      ))}

      {flowerAccents.map((plant) => (
        <BloomSprig key={plant.id} {...plant} />
      ))}

      {pebbles.map(([x, y, z, scale, color], index) => (
        <mesh key={`garden-pebble-${index}`} castShadow receiveShadow position={[x, y, z]} scale={[scale * 1.25, scale * 0.55, scale]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}

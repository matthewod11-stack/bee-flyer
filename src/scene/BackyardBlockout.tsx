import type { BackyardLevel, Obstacle } from '../game/types'

type BlockProps = {
  level: BackyardLevel
}

function Box({
  position,
  scale,
  color,
  roughness = 0.8,
}: {
  position: [number, number, number]
  scale: [number, number, number]
  color: string
  roughness?: number
}) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={scale} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  )
}

type ObstacleBlockStyle = {
  color: string
  roughness?: number
  metalness?: number
  opacity?: number
}

const obstacleBlockStyles: Record<string, ObstacleBlockStyle> = {
  'pool-water': { color: '#1fa6b8', roughness: 0.08, metalness: 0.02, opacity: 0.68 },
  'pergola-post-left': { color: '#7b4a31' },
  'pergola-post-right': { color: '#7b4a31' },
  'patio-chair': { color: '#7a5d49' },
  'deck-rail': { color: '#5b3528' },
}

const fallbackObstacleStyle: ObstacleBlockStyle = {
  color: '#85543d',
}

const fenceBoardXs = Array.from({ length: 15 }, (_, index) => -13.2 + index * 1.9)
const sideFenceZs = Array.from({ length: 11 }, (_, index) => -8.7 + index * 1.9)
const deckPlankXs = Array.from({ length: 8 }, (_, index) => 3.5 + index * 1)
const patioPaverZs = Array.from({ length: 5 }, (_, index) => -2.2 + index * 1.25)
const backgroundTrees = [
  [-12.4, -11.7, 1.1, '#355f35', '#4e7a3d'],
  [-8.2, -12.05, 0.86, '#4f7436', '#6c8f45'],
  [-3.4, -11.85, 1.0, '#2f5734', '#52783d'],
  [2.3, -12.1, 0.92, '#416b39', '#678d46'],
  [7.6, -11.82, 1.05, '#365f35', '#567f3f'],
  [12.3, -12.0, 0.88, '#496d36', '#76954b'],
] as const

function obstaclePosition(obstacle: Obstacle): [number, number, number] {
  return [obstacle.position.x, obstacle.position.y, obstacle.position.z]
}

function obstacleScale(obstacle: Obstacle): [number, number, number] {
  return [obstacle.halfExtents.x * 2, obstacle.halfExtents.y * 2, obstacle.halfExtents.z * 2]
}

function ObstacleBlock({
  obstacle,
  color,
  roughness = 0.8,
  metalness = 0,
  opacity = 1,
}: {
  obstacle: Obstacle
} & ObstacleBlockStyle) {
  return (
    <mesh castShadow receiveShadow position={obstaclePosition(obstacle)}>
      <boxGeometry args={obstacleScale(obstacle)} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity >= 1}
      />
    </mesh>
  )
}

function PoolVisual({ obstacle }: { obstacle: Obstacle }) {
  const width = obstacle.halfExtents.x * 2
  const depth = obstacle.halfExtents.z * 2
  const topY = obstacle.position.y + obstacle.halfExtents.y + 0.03

  return (
    <group>
      <mesh receiveShadow position={[obstacle.position.x, topY - 0.08, obstacle.position.z]}>
        <boxGeometry args={[width + 1.2, 0.12, depth + 1.1]} />
        <meshStandardMaterial color="#d4d7c7" roughness={0.78} />
      </mesh>

      <mesh receiveShadow position={[obstacle.position.x, topY, obstacle.position.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#5ec7d5" roughness={0.18} metalness={0.02} transparent opacity={0.66} />
      </mesh>

      <mesh position={[obstacle.position.x - 2.4, topY + 0.025, obstacle.position.z - 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.8, 0.58, 1]}>
        <torusGeometry args={[1, 0.015, 8, 54]} />
        <meshBasicMaterial color="#d8fbff" transparent opacity={0.28} />
      </mesh>

      <mesh position={[obstacle.position.x + 2.9, topY + 0.028, obstacle.position.z + 0.75]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.1, 0.44, 1]}>
        <torusGeometry args={[1, 0.012, 8, 48]} />
        <meshBasicMaterial color="#d8fbff" transparent opacity={0.22} />
      </mesh>

      <Box position={[obstacle.position.x, topY + 0.04, obstacle.position.z - depth / 2 - 0.18]} scale={[width + 0.7, 0.18, 0.28]} color="#c9cdbd" roughness={0.75} />
      <Box position={[obstacle.position.x, topY + 0.04, obstacle.position.z + depth / 2 + 0.18]} scale={[width + 0.7, 0.18, 0.28]} color="#c9cdbd" roughness={0.75} />
      <Box position={[obstacle.position.x - width / 2 - 0.18, topY + 0.04, obstacle.position.z]} scale={[0.28, 0.18, depth + 0.7]} color="#d8dbc9" roughness={0.75} />
      <Box position={[obstacle.position.x + width / 2 + 0.18, topY + 0.04, obstacle.position.z]} scale={[0.28, 0.18, depth + 0.7]} color="#d8dbc9" roughness={0.75} />
    </group>
  )
}

function FenceBackdrop() {
  return (
    <group>
      <Box position={[0, 1.55, -10.75]} scale={[28.6, 3.1, 0.2]} color="#7c684f" roughness={0.88} />
      {fenceBoardXs.map((x, index) => (
        <Box
          key={`back-fence-board-${index}`}
          position={[x, 1.63 + (index % 3) * 0.03, -10.48]}
          scale={[0.82, 3.0 + (index % 2) * 0.14, 0.12]}
          color={index % 2 === 0 ? '#a07c57' : '#92714f'}
          roughness={0.9}
        />
      ))}
      {[-13.8, -9.4, -5, -0.6, 3.8, 8.2, 12.6].map((x) => (
        <Box key={`back-fence-post-${x}`} position={[x, 1.72, -10.28]} scale={[0.28, 3.45, 0.28]} color="#6f543a" roughness={0.86} />
      ))}
      <Box position={[0, 2.65, -10.15]} scale={[28.4, 0.16, 0.16]} color="#604633" roughness={0.82} />
      <Box position={[0, 0.72, -10.14]} scale={[28.4, 0.12, 0.14]} color="#604633" roughness={0.82} />

      {sideFenceZs.map((z, index) => (
        <Box
          key={`right-fence-board-${index}`}
          position={[13.92, 1.5, z]}
          scale={[0.12, 2.75, 0.86]}
          color={index % 2 === 0 ? '#8d7152' : '#9b7c5a'}
          roughness={0.9}
        />
      ))}
      <Box position={[14.05, 2.42, 0.8]} scale={[0.16, 0.16, 20.5]} color="#604633" roughness={0.82} />
      <Box position={[14.06, 0.66, 0.8]} scale={[0.14, 0.12, 20.5]} color="#604633" roughness={0.82} />

      {sideFenceZs.map((z, index) => (
        <Box
          key={`left-fence-board-${index}`}
          position={[-13.92, 1.42, z]}
          scale={[0.12, 2.6, 0.84]}
          color={index % 2 === 0 ? '#806749' : '#917351'}
          roughness={0.9}
        />
      ))}
      <Box position={[-14.05, 2.34, 0.8]} scale={[0.16, 0.16, 20.5]} color="#604633" roughness={0.82} />
      <Box position={[-14.06, 0.62, 0.8]} scale={[0.14, 0.12, 20.5]} color="#604633" roughness={0.82} />
    </group>
  )
}

function BackgroundTrees() {
  return (
    <group>
      {backgroundTrees.map(([x, z, scale, darkLeaf, lightLeaf], index) => (
        <group key={`background-tree-${index}`} position={[x, 0, z]} scale={scale}>
          <Box position={[0, 2.35, 0]} scale={[0.34, 3.1, 0.34]} color="#6a452e" roughness={0.88} />
          <mesh castShadow receiveShadow position={[-0.35, 4.2, 0]} scale={[1.55, 1.05, 1.15]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={darkLeaf} roughness={0.95} />
          </mesh>
          <mesh castShadow receiveShadow position={[0.6, 4.45, -0.1]} scale={[1.35, 0.92, 1.05]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={lightLeaf} roughness={0.95} />
          </mesh>
          <mesh castShadow receiveShadow position={[0.05, 5.05, 0.18]} scale={[1.18, 0.86, 0.95]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={index % 2 === 0 ? '#638a46' : '#3f6738'} roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function DeckAndPatio() {
  return (
    <group>
      <Box position={[7, 0.08, 8]} scale={[8.4, 0.16, 5.6]} color="#6f432e" roughness={0.86} />
      {deckPlankXs.map((x, index) => (
        <Box key={`deck-plank-${index}`} position={[x, 0.19, 8]} scale={[0.08, 0.055, 5.62]} color={index % 2 === 0 ? '#8f5c3c' : '#7b4d32'} roughness={0.84} />
      ))}
      {patioPaverZs.map((z) => (
        <Box key={`patio-paver-${z}`} position={[6.9, 0.035, z]} scale={[2.7, 0.045, 0.95]} color="#bcae99" roughness={0.9} />
      ))}
      <Box position={[5.5, 3.8, 8]} scale={[7.4, 0.28, 0.36]} color="#7b4a31" roughness={0.82} />
      <Box position={[5.5, 3.8, 6]} scale={[7.4, 0.28, 0.36]} color="#7b4a31" roughness={0.82} />
      <Box position={[5.5, 3.45, 7]} scale={[0.24, 0.22, 2.25]} color="#a56b42" roughness={0.84} />
      <Box position={[8.4, 3.45, 7]} scale={[0.24, 0.22, 2.25]} color="#a56b42" roughness={0.84} />
      <Box position={[2.7, 3.45, 7]} scale={[0.24, 0.22, 2.25]} color="#a56b42" roughness={0.84} />
      <Box position={[8.6, 0.58, 3.65]} scale={[1.2, 1.05, 1.2]} color="#745846" roughness={0.86} />
    </group>
  )
}

function ShedVisual() {
  return (
    <group>
      <Box position={[-4.5, 1.2, -8.8]} scale={[3.2, 2.35, 2.35]} color="#344137" roughness={0.88} />
      <Box position={[-4.5, 2.52, -8.8]} scale={[3.65, 0.28, 2.72]} color="#543426" roughness={0.82} />
      <Box position={[-5.45, 1.05, -7.55]} scale={[0.72, 1.35, 0.08]} color="#1d2524" roughness={0.92} />
      <Box position={[-3.52, 1.35, -7.54]} scale={[0.62, 0.52, 0.08]} color="#d6e8d5" roughness={0.35} />
      <Box position={[-4.52, 0.22, -7.48]} scale={[3.1, 0.18, 0.22]} color="#151b1b" roughness={0.8} />
    </group>
  )
}

export function BackyardBlockout({ level }: BlockProps) {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[32, 26]} />
        <meshStandardMaterial color="#756148" roughness={0.94} />
      </mesh>

      {level.obstacles.map((obstacle) =>
        obstacle.id === 'pool-water' ? (
          <PoolVisual key={`blocker-${obstacle.id}`} obstacle={obstacle} />
        ) : (
          <ObstacleBlock
            key={`blocker-${obstacle.id}`}
            obstacle={obstacle}
            {...(obstacleBlockStyles[obstacle.id] ?? fallbackObstacleStyle)}
          />
        ),
      )}

      <FenceBackdrop />
      <BackgroundTrees />
      <DeckAndPatio />
      <ShedVisual />

      {level.obstacles.map((obstacle) => (
        <mesh key={`collision-${obstacle.id}`} position={obstaclePosition(obstacle)} visible={false}>
          <boxGeometry args={obstacleScale(obstacle)} />
          <meshBasicMaterial color="red" />
        </mesh>
      ))}
    </group>
  )
}

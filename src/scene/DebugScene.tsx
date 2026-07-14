import type { GameState } from '../game/types'

type DebugSceneProps = {
  state: GameState
}

export function DebugScene({ state }: DebugSceneProps) {
  const { bounds } = state.level
  const width = bounds.max.x - bounds.min.x
  const depth = bounds.max.z - bounds.min.z
  const centerX = bounds.min.x + width / 2
  const centerZ = bounds.min.z + depth / 2

  return (
    <group>
      <mesh position={[centerX, bounds.min.y - 0.02, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth, 12, 12]} />
        <meshBasicMaterial color="#f8f2dc" wireframe transparent opacity={0.22} />
      </mesh>

      {state.level.obstacles.map((obstacle) => (
        <mesh key={obstacle.id} position={[obstacle.position.x, obstacle.position.y, obstacle.position.z]}>
          <boxGeometry args={[obstacle.halfExtents.x * 2, obstacle.halfExtents.y * 2, obstacle.halfExtents.z * 2]} />
          <meshBasicMaterial color="#ff8668" wireframe transparent opacity={0.52} />
        </mesh>
      ))}
    </group>
  )
}

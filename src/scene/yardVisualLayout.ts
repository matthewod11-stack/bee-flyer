import type { BackyardLevel, Vec3 } from '../game/types'
import type { YardAssetKey } from './yardAssets'

export type YardPlacement = {
  id: string
  asset: YardAssetKey
  position: Vec3
  rotationY: number
  scale: number
  role: 'flower' | 'garden-bed' | 'potted-plant' | 'structure' | 'patio-prop'
}

export const yardDressingPlacements: YardPlacement[] = [
  { id: 'shrub-pool-left', asset: 'garden-shrub-v1', position: { x: -11.2, y: 0.12, z: -5.2 }, rotationY: 0.4, scale: 0.86, role: 'garden-bed' },
  { id: 'shrub-shed-bed', asset: 'garden-shrub-v1', position: { x: -7.8, y: 0.12, z: -8.2 }, rotationY: -0.2, scale: 0.78, role: 'garden-bed' },
  { id: 'shrub-deck-edge', asset: 'garden-shrub-v1', position: { x: 11.2, y: 0.12, z: -4.4 }, rotationY: 0.8, scale: 0.82, role: 'garden-bed' },
  { id: 'shrub-sage-side', asset: 'garden-shrub-v1', position: { x: 10.8, y: 0.12, z: 5.2 }, rotationY: -0.7, scale: 0.74, role: 'garden-bed' },
  { id: 'shrub-poppy-back', asset: 'garden-shrub-v1', position: { x: -12.1, y: 0.12, z: 8.1 }, rotationY: 0.1, scale: 0.8, role: 'garden-bed' },
  { id: 'pot-patio-pink', asset: 'terracotta-pot-v1', position: { x: 8.2, y: 0.1, z: 6.1 }, rotationY: -0.4, scale: 0.72, role: 'potted-plant' },
  { id: 'pot-patio-purple', asset: 'terracotta-pot-v1', position: { x: 10.1, y: 0.1, z: 3.7 }, rotationY: 0.6, scale: 0.68, role: 'potted-plant' },
  { id: 'pot-poppy-corner', asset: 'terracotta-pot-v1', position: { x: -10.6, y: 0.1, z: 8.8 }, rotationY: 0.2, scale: 0.66, role: 'potted-plant' },
  { id: 'pot-pergola-clay', asset: 'terracotta-pot-v1', position: { x: 3.15, y: 0.1, z: 8.55 }, rotationY: -0.35, scale: 0.58, role: 'potted-plant' },
  { id: 'pot-deck-step', asset: 'terracotta-pot-v1', position: { x: 9.35, y: 0.1, z: 5.35 }, rotationY: 0.95, scale: 0.52, role: 'potted-plant' },
  { id: 'chair-patio-readable', asset: 'patio-chair-v1', position: { x: 6.1, y: 0.1, z: 3.1 }, rotationY: -0.65, scale: 0.92, role: 'patio-prop' },
  { id: 'deck-rail-front-a', asset: 'deck-rail-v1', position: { x: 12, y: 0.2, z: -2.4 }, rotationY: Math.PI / 2, scale: 1.2, role: 'structure' },
  { id: 'deck-rail-front-b', asset: 'deck-rail-v1', position: { x: 12, y: 0.2, z: 0 }, rotationY: Math.PI / 2, scale: 1.2, role: 'structure' },
  { id: 'deck-rail-front-c', asset: 'deck-rail-v1', position: { x: 12, y: 0.2, z: 2.4 }, rotationY: Math.PI / 2, scale: 1.2, role: 'structure' },
  { id: 'pergola-cross-a', asset: 'pergola-accent-v1', position: { x: 4.2, y: 2.9, z: 7.3 }, rotationY: 0, scale: 1.1, role: 'structure' },
  { id: 'pergola-cross-b', asset: 'pergola-accent-v1', position: { x: 7.0, y: 2.9, z: 7.3 }, rotationY: 0, scale: 1.1, role: 'structure' },
  { id: 'pool-coping-nw', asset: 'pool-coping-v1', position: { x: -5.8, y: 0.96, z: -4.2 }, rotationY: 0, scale: 1.2, role: 'structure' },
  { id: 'pool-coping-ne', asset: 'pool-coping-v1', position: { x: 4.0, y: 0.96, z: -4.2 }, rotationY: 0, scale: 1.2, role: 'structure' },
  { id: 'pool-coping-sw', asset: 'pool-coping-v1', position: { x: -5.8, y: 0.96, z: 2.1 }, rotationY: 0, scale: 1.2, role: 'structure' },
  { id: 'pool-coping-se', asset: 'pool-coping-v1', position: { x: 4.0, y: 0.96, z: 2.1 }, rotationY: 0, scale: 1.2, role: 'structure' },
]

export function placementsWithinBounds(level: BackyardLevel, placements: YardPlacement[] = yardDressingPlacements): boolean {
  return placements.every(
    (placement) =>
      placement.position.x >= level.bounds.min.x &&
      placement.position.x <= level.bounds.max.x &&
      placement.position.z >= level.bounds.min.z &&
      placement.position.z <= level.bounds.max.z,
  )
}

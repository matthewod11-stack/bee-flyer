import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BEE_GLTF_EXPECTED_NODES, BEE_GLTF_PATH, BEE_GLTF_REAR_VIEW_NODES } from './beeAsset'

function readGlbJsonChunk(file: Buffer): unknown {
  const magic = file.toString('utf8', 0, 4)
  const version = file.readUInt32LE(4)
  const jsonChunkLength = file.readUInt32LE(12)
  const jsonChunkType = file.toString('utf8', 16, 20)
  const jsonChunk = file.toString('utf8', 20, 20 + jsonChunkLength)

  expect(magic).toBe('glTF')
  expect(version).toBe(2)
  expect(jsonChunkType).toBe('JSON')

  return JSON.parse(jsonChunk)
}

describe('bee GLB asset', () => {
  it('uses a web runtime GLB path with required animation nodes', () => {
    expect(BEE_GLTF_PATH).toBe('/assets/bee/player-bee-v2.glb')
    expect(BEE_GLTF_EXPECTED_NODES).toEqual([
      'Bee_Player_Root',
      'Bee_LeftWing',
      'Bee_RightWing',
      'Bee_LeftPollenBasket',
      'Bee_RightPollenBasket',
    ])
    expect(BEE_GLTF_REAR_VIEW_NODES).toEqual([
      'Bee_RearReadableAbdomen',
      'Bee_RearAbdomenStripe_1',
      'Bee_RearAbdomenStripe_2',
      'Bee_RearAbdomenStripe_3',
      'Bee_RearAbdomenStripe_4',
      'Bee_RearDorsalBand_1',
      'Bee_RearDorsalBand_2',
      'Bee_RearDorsalBand_3',
      'Bee_AbdomenRearCap',
    ])
  })

  it('ships a valid GLB with stable node names for runtime animation hooks and rear-view readability', () => {
    const assetPath = join(process.cwd(), 'public', BEE_GLTF_PATH)

    expect(existsSync(assetPath)).toBe(true)

    const file = readFileSync(assetPath)
    const gltf = readGlbJsonChunk(file) as { nodes?: Array<{ name?: string }> }
    const nodeNames = new Set(gltf.nodes?.map((node) => node.name).filter(Boolean))

    expect(file.length).toBeLessThan(250_000)
    for (const nodeName of [...BEE_GLTF_EXPECTED_NODES, ...BEE_GLTF_REAR_VIEW_NODES]) {
      expect(nodeNames.has(nodeName)).toBe(true)
    }
  })
})

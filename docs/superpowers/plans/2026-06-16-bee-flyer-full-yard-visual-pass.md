# Bee Flyer Full Yard Visual Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the current free-roam Bee Flyer yard so it reads as a photo-backed macro backyard with richer pollinator-garden visuals, while keeping gameplay rules unchanged.

**Architecture:** Keep simulation, input, scene, and DOM UI boundaries intact. `src/game` remains unchanged unless a visual placement needs existing level metadata; `src/scene` owns visual assets, GLB loading, materials, layout, lighting, and browser-facing visual verification. Third-party and procedural assets must go through a documented asset register before runtime use.

**Tech Stack:** TypeScript, Vite, React, React Three Fiber, Three.js, Drei `useGLTF`, Vitest, Playwright, Node asset scripts, GLB/glTF 2.0 runtime assets.

---

## Prerequisites And Worktree Rule

The current worktree may contain unrelated bee GLB rear-view edits:

- `docs/superpowers/specs/2026-06-15-bee-runtime-glb-asset.md`
- `public/assets/bee/player-bee-v2.glb`
- `scripts/generate-bee-glb.mjs`
- `src/scene/beeAsset.test.ts`
- `src/scene/beeAsset.ts`

Before executing this plan, either commit those changes separately or execute this visual pass in an isolated branch/worktree. Do not stage those bee GLB files in any full-yard visual pass commit unless the user explicitly folds that work into this pass.

## Source Map

- Create `docs/assets/bee-flyer-asset-source-register.json`: provenance, license, optimization, and runtime-path register for imported and generated visual assets.
- Create `scripts/validate-asset-register.mjs`: validates the source register and any approved runtime asset paths.
- Create `src/scripts/validateAssetRegister.test.ts`: regression coverage for malformed source registers and runtime path confinement.
- Modify `package.json`: add `assets:validate` in Task 1, then add `assets:yard` in Task 3 when the generator exists.
- Create `src/scene/yardAssets.ts`: typed runtime manifest for yard GLBs.
- Create `src/scene/yardAssets.test.ts`: GLB existence, size, node-name, and source-register coverage tests.
- Create `scripts/generate-yard-glbs.mjs`: repo-owned fallback GLB generator for flowers, shrubs, pots, patio/yard props, and structural accents.
- Create `src/scene/yardVisualLayout.ts`: pure placement data for free-roam yard dressing.
- Create `src/scene/yardVisualLayout.test.ts`: placement uniqueness, bounds, and coverage tests.
- Create `src/scene/YardAsset.tsx`: reusable Drei GLB loader wrapper with shadow/material normalization.
- Create `src/scene/YardDressing.tsx`: whole-yard visual dressing layer.
- Modify `src/scene/BackyardBlockout.tsx`: improve base surfaces/materials while keeping collision blockers aligned.
- Modify `src/scene/Collectibles.tsx`: replace simple flower blobs with richer species-inspired flower assets while preserving rings and gameplay state.
- Modify `src/scene/GameScene.tsx`: add yard dressing and tune visual atmosphere.
- Modify `e2e/smoke.spec.ts`: add visual review attachment and canvas/HUD smoke coverage for the full-yard pass.

## Asset Candidate Notes

Use these free-first sources as the initial candidate set. Runtime imports are still gated by the source register and optimization tasks below.

- [Kenney Nature Kit](https://kenney.nl/assets/nature-kit): 3D nature pack, Creative Commons CC0, 330 files. Good source for prototype foliage and rocks.
- [Quaternius Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit.html): CC0, includes glTF, flowers, plants, bushes, rocks, and trees. Useful for pollinator-rich garden dressing after material normalization.
- [Poly Pizza Quaternius Ultimate Stylized Nature Pack](https://poly.pizza/bundle/Ultimate-Stylized-Nature-Pack-zyIyYd9yGr): CC0 GLB bundle mirror with flowers, bushes, grass, rocks, and trees. Useful when direct GLB download is easier than source-pack conversion.
- [Poly Haven license](https://polyhaven.com/license): all Poly Haven assets are CC0. Use selectively for higher-fidelity props/material references because file sizes can be much larger than game-ready packs.
- [Poly Haven Potted Plant 01](https://polyhaven.com/a/potted_plant_01): strong realism reference and possible future high-fidelity potted plant candidate, but too heavy unless downsampled aggressively.

## Task 1: Add Asset Source Register And Validation Script

**Files:**
- Create: `docs/assets/bee-flyer-asset-source-register.json`
- Create: `scripts/validate-asset-register.mjs`
- Create: `src/scripts/validateAssetRegister.test.ts`
- Modify: `package.json`

- [ ] **Step 1: Add the source register**

Create `docs/assets/bee-flyer-asset-source-register.json`:

```json
{
  "version": 1,
  "project": "Bee Flyer",
  "updated": "2026-06-16",
  "sources": [
    {
      "id": "bee-flyer-procedural-yard-v1",
      "assetName": "Bee Flyer Procedural Yard Fallback GLBs",
      "sourceUrl": "repo:scripts/generate-yard-glbs.mjs",
      "author": "Bee Flyer",
      "vendor": "repo",
      "licenseName": "Project-owned",
      "licenseUrl": "repo:LICENSE",
      "commercialUse": true,
      "attributionRequired": false,
      "redistributionAllowed": true,
      "rawSourceRedistributable": true,
      "originalFormat": "Three.js procedural source",
      "runtimeFormat": "GLB",
      "runtimePaths": [],
      "optimizationSteps": [
        "Generated directly as compact GLB via Three.js GLTFExporter",
        "Validated by src/scene/yardAssets.test.ts"
      ],
      "fileSizeBytes": null,
      "styleFit": "Fallback source for flowers, shrubs, potted plants, patio props, and structural accents when third-party assets are not selected or fail intake.",
      "attributionText": "",
      "reviewStatus": "approved-source"
    },
    {
      "id": "kenney-nature-kit",
      "assetName": "Nature Kit",
      "sourceUrl": "https://kenney.nl/assets/nature-kit",
      "author": "Kenney",
      "vendor": "Kenney",
      "licenseName": "Creative Commons CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "commercialUse": true,
      "attributionRequired": false,
      "redistributionAllowed": true,
      "rawSourceRedistributable": true,
      "originalFormat": "Kenney downloadable 3D asset pack",
      "runtimeFormat": "GLB after intake",
      "runtimePaths": [],
      "optimizationSteps": [],
      "fileSizeBytes": null,
      "styleFit": "Good free-first candidate for simple nature props after scale, material, and style normalization.",
      "attributionText": "",
      "reviewStatus": "approved-source"
    },
    {
      "id": "quaternius-stylized-nature-megakit",
      "assetName": "Stylized Nature MegaKit",
      "sourceUrl": "https://quaternius.com/packs/stylizednaturemegakit.html",
      "author": "Quaternius",
      "vendor": "Quaternius",
      "licenseName": "Creative Commons CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "commercialUse": true,
      "attributionRequired": false,
      "redistributionAllowed": true,
      "rawSourceRedistributable": true,
      "originalFormat": "FBX, OBJ, Blend, glTF",
      "runtimeFormat": "GLB or glTF after intake",
      "runtimePaths": [],
      "optimizationSteps": [],
      "fileSizeBytes": null,
      "styleFit": "Strong candidate for flowers, bushes, grass, and garden-bed dressing; needs material restraint to avoid fantasy drift.",
      "attributionText": "",
      "reviewStatus": "approved-source"
    },
    {
      "id": "poly-pizza-quaternius-ultimate-stylized-nature-pack",
      "assetName": "Ultimate Stylized Nature Pack",
      "sourceUrl": "https://poly.pizza/bundle/Ultimate-Stylized-Nature-Pack-zyIyYd9yGr",
      "author": "Quaternius",
      "vendor": "Poly Pizza",
      "licenseName": "Creative Commons CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "commercialUse": true,
      "attributionRequired": false,
      "redistributionAllowed": true,
      "rawSourceRedistributable": true,
      "originalFormat": "GLB bundle",
      "runtimeFormat": "GLB after intake",
      "runtimePaths": [],
      "optimizationSteps": [],
      "fileSizeBytes": null,
      "styleFit": "Good GLB-first candidate for flowers, bushes, grass, and rocks if the pack downloads cleanly and asset scale is consistent.",
      "attributionText": "",
      "reviewStatus": "approved-source"
    },
    {
      "id": "poly-haven-potted-plant-01",
      "assetName": "Potted Plant 01",
      "sourceUrl": "https://polyhaven.com/a/potted_plant_01",
      "author": "Rico Cilliers",
      "vendor": "Poly Haven",
      "licenseName": "Creative Commons CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "commercialUse": true,
      "attributionRequired": false,
      "redistributionAllowed": true,
      "rawSourceRedistributable": true,
      "originalFormat": "Blend, glTF, USD, FBX ZIP",
      "runtimeFormat": "GLB after downsample and optimization",
      "runtimePaths": [],
      "optimizationSteps": [],
      "fileSizeBytes": null,
      "styleFit": "High-realism reference and possible future hero potted plant; likely too heavy for this pass unless aggressively reduced.",
      "attributionText": "",
      "reviewStatus": "approved-source"
    }
  ]
}
```

- [ ] **Step 2: Add the validation script**

Create `scripts/validate-asset-register.mjs`:

```js
import { lstat, readFile, realpath } from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'

const projectRoot = process.cwd()
const registerPath = resolve(projectRoot, 'docs/assets/bee-flyer-asset-source-register.json')
const publicAssetsRoot = resolve(projectRoot, 'public/assets')
const allowedStatuses = new Set(['approved-source', 'approved-runtime', 'rejected', 'needs-follow-up'])
const requiredStringFields = [
  'id',
  'assetName',
  'sourceUrl',
  'author',
  'vendor',
  'licenseName',
  'licenseUrl',
  'originalFormat',
  'runtimeFormat',
  'styleFit',
  'reviewStatus',
]

function fail(message) {
  console.error(`Asset register validation failed: ${message}`)
  process.exitCode = 1
}

function isBoolean(value) {
  return typeof value === 'boolean'
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPathInside(childPath, parentPath) {
  const relativePath = relative(parentPath, childPath)
  return relativePath === '' || (relativePath !== '' && !relativePath.startsWith('..') && !isAbsolute(relativePath))
}

const registerText = await readFile(registerPath, 'utf8')
let register
try {
  register = JSON.parse(registerText)
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error)
  fail(`register JSON is invalid: ${detail}`)
  process.exit(process.exitCode)
}

if (!isObject(register)) {
  fail('register must be an object')
  process.exit(process.exitCode)
}
if (register.version !== 1) fail('version must be 1')
if (register.project !== 'Bee Flyer') fail('project must be Bee Flyer')
if (typeof register.updated !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(register.updated)) {
  fail('updated must use YYYY-MM-DD')
}
if (!Array.isArray(register.sources) || register.sources.length === 0) fail('sources must be a non-empty array')

const seen = new Set()

for (const [index, source] of (Array.isArray(register.sources) ? register.sources : []).entries()) {
  if (!isObject(source)) {
    fail(`source at index ${index} must be an object`)
    continue
  }

  const sourceId = typeof source.id === 'string' && source.id.trim() !== '' ? source.id : `source at index ${index}`

  for (const field of requiredStringFields) {
    if (typeof source[field] !== 'string' || source[field].trim() === '') {
      fail(`${sourceId} is missing string field ${field}`)
    }
  }

  if (typeof source.id === 'string' && source.id.trim() !== '') {
    if (seen.has(source.id)) fail(`duplicate source id ${source.id}`)
    seen.add(source.id)
  }

  if (!allowedStatuses.has(source.reviewStatus)) {
    fail(`${sourceId} has invalid reviewStatus ${source.reviewStatus}`)
  }

  for (const field of ['commercialUse', 'attributionRequired', 'redistributionAllowed', 'rawSourceRedistributable']) {
    if (!isBoolean(source[field])) fail(`${sourceId} must use boolean ${field}`)
  }

  if (!Array.isArray(source.runtimePaths)) fail(`${sourceId} runtimePaths must be an array`)
  if (!Array.isArray(source.optimizationSteps)) fail(`${sourceId} optimizationSteps must be an array`)
  if (typeof source.attributionText !== 'string') fail(`${sourceId} attributionText must be a string`)
  if (typeof source.fileSizeBytes !== 'number' && source.fileSizeBytes !== null) {
    fail(`${sourceId} fileSizeBytes must be a number or null`)
  }

  if (source.reviewStatus === 'approved-runtime') {
    const runtimePaths = Array.isArray(source.runtimePaths) ? source.runtimePaths : []
    const optimizationSteps = Array.isArray(source.optimizationSteps) ? source.optimizationSteps : []

    if (runtimePaths.length === 0) fail(`${sourceId} approved-runtime source needs runtimePaths`)
    if (optimizationSteps.length === 0) fail(`${sourceId} approved-runtime source needs optimizationSteps`)
    for (const runtimePath of runtimePaths) {
      if (typeof runtimePath !== 'string') {
        fail(`${sourceId} runtime path must be a string`)
        continue
      }

      const resolvedRuntimePath = resolve(projectRoot, runtimePath)
      if (!isPathInside(resolvedRuntimePath, publicAssetsRoot)) {
        fail(`${sourceId} runtime path must stay under public/assets: ${runtimePath}`)
        continue
      }

      const info = await lstat(resolvedRuntimePath).catch(() => null)
      if (!info) {
        fail(`${sourceId} runtime path does not exist: ${runtimePath}`)
      } else if (info.isSymbolicLink()) {
        fail(`${sourceId} runtime path must not be a symlink: ${runtimePath}`)
      } else if (!info.isFile()) {
        fail(`${sourceId} runtime path must be a file: ${runtimePath}`)
      } else if (info.size <= 0) {
        fail(`${sourceId} runtime path is empty: ${runtimePath}`)
      } else {
        const realPublicAssetsRoot = await realpath(publicAssetsRoot).catch(() => null)
        const realRuntimePath = await realpath(resolvedRuntimePath).catch(() => null)
        if (!realPublicAssetsRoot) {
          fail(`${sourceId} public/assets root does not exist`)
        } else if (!realRuntimePath) {
          fail(`${sourceId} runtime path could not be resolved: ${runtimePath}`)
        } else if (!isPathInside(realRuntimePath, realPublicAssetsRoot)) {
          fail(`${sourceId} runtime path must stay under public/assets after resolving symlinks: ${runtimePath}`)
        }
      }
    }
  }
}

if (process.exitCode) process.exit(process.exitCode)
console.log(`Validated ${Array.isArray(register.sources) ? register.sources.length : 0} asset source entries`)
```

- [ ] **Step 3: Add validator regression tests**

Create `src/scripts/validateAssetRegister.test.ts` with focused process-level coverage for:

- A valid one-entry source register.
- Malformed register JSON.
- A non-object register root.
- Missing or non-array `sources`.
- `null` or non-object source entries.
- Approved runtime paths that resolve outside `public/assets`.
- Approved runtime directories, final-path symlinks, and symlinked parent-directory escapes.
- Invalid `updated` date format.
- Missing or invalid `fileSizeBytes`.

- [ ] **Step 4: Add the validation script to `package.json`**

Modify the `scripts` object in `package.json`:

```json
{
  "scripts": {
    "assets:bee": "node scripts/generate-bee-glb.mjs",
    "assets:validate": "node scripts/validate-asset-register.mjs",
    "dev": "vite --host 127.0.0.1",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "lint": "tsc -b --pretty false"
  }
}
```

- [ ] **Step 5: Run the register validation**

Run:

```bash
npm run assets:validate
```

Expected:

```text
Validated 5 asset source entries
```

- [ ] **Step 6: Run focused checks**

Run:

```bash
npm run lint
```

Expected: TypeScript completes with no errors.

- [ ] **Step 7: Commit Task 1**

```bash
git add package.json docs/assets/bee-flyer-asset-source-register.json scripts/validate-asset-register.mjs src/scripts/validateAssetRegister.test.ts
git commit -m "chore: add yard asset source register"
```

## Task 2: Add Yard Asset Manifest And Failing Asset Tests

**Files:**
- Create: `src/scene/yardAssets.ts`
- Create: `src/scene/yardAssets.test.ts`

- [ ] **Step 1: Create the yard asset manifest**

Create `src/scene/yardAssets.ts`:

```ts
export type YardAssetCategory = 'flower' | 'plant' | 'prop' | 'structure'

export type YardAssetDefinition = {
  key: YardAssetKey
  path: string
  sourceId: string
  category: YardAssetCategory
  maxBytes: number
  rootNode: string
}

export type YardAssetKey =
  | 'flower-california-poppy-v1'
  | 'flower-hummingbird-sage-v1'
  | 'flower-california-buckwheat-v1'
  | 'flower-silver-bush-lupine-v1'
  | 'garden-shrub-v1'
  | 'terracotta-pot-v1'
  | 'patio-chair-v1'
  | 'deck-rail-v1'
  | 'pergola-accent-v1'
  | 'pool-coping-v1'

export const YARD_ASSET_SOURCE_ID = 'bee-flyer-procedural-yard-v1'

export const yardAssetManifest: Record<YardAssetKey, YardAssetDefinition> = {
  'flower-california-poppy-v1': {
    key: 'flower-california-poppy-v1',
    path: '/assets/yard/generated/flower-california-poppy-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'flower',
    maxBytes: 80_000,
    rootNode: 'Yard_Flower_CaliforniaPoppy_Root',
  },
  'flower-hummingbird-sage-v1': {
    key: 'flower-hummingbird-sage-v1',
    path: '/assets/yard/generated/flower-hummingbird-sage-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'flower',
    maxBytes: 80_000,
    rootNode: 'Yard_Flower_HummingbirdSage_Root',
  },
  'flower-california-buckwheat-v1': {
    key: 'flower-california-buckwheat-v1',
    path: '/assets/yard/generated/flower-california-buckwheat-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'flower',
    maxBytes: 90_000,
    rootNode: 'Yard_Flower_CaliforniaBuckwheat_Root',
  },
  'flower-silver-bush-lupine-v1': {
    key: 'flower-silver-bush-lupine-v1',
    path: '/assets/yard/generated/flower-silver-bush-lupine-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'flower',
    maxBytes: 90_000,
    rootNode: 'Yard_Flower_SilverBushLupine_Root',
  },
  'garden-shrub-v1': {
    key: 'garden-shrub-v1',
    path: '/assets/yard/generated/garden-shrub-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'plant',
    maxBytes: 90_000,
    rootNode: 'Yard_GardenShrub_Root',
  },
  'terracotta-pot-v1': {
    key: 'terracotta-pot-v1',
    path: '/assets/yard/generated/terracotta-pot-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'plant',
    maxBytes: 80_000,
    rootNode: 'Yard_TerracottaPot_Root',
  },
  'patio-chair-v1': {
    key: 'patio-chair-v1',
    path: '/assets/yard/generated/patio-chair-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'prop',
    maxBytes: 70_000,
    rootNode: 'Yard_PatioChair_Root',
  },
  'deck-rail-v1': {
    key: 'deck-rail-v1',
    path: '/assets/yard/generated/deck-rail-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'structure',
    maxBytes: 60_000,
    rootNode: 'Yard_DeckRail_Root',
  },
  'pergola-accent-v1': {
    key: 'pergola-accent-v1',
    path: '/assets/yard/generated/pergola-accent-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'structure',
    maxBytes: 70_000,
    rootNode: 'Yard_PergolaAccent_Root',
  },
  'pool-coping-v1': {
    key: 'pool-coping-v1',
    path: '/assets/yard/generated/pool-coping-v1.glb',
    sourceId: YARD_ASSET_SOURCE_ID,
    category: 'structure',
    maxBytes: 70_000,
    rootNode: 'Yard_PoolCoping_Root',
  },
}

export const flowerAssetById = {
  'flower-poppy': 'flower-california-poppy-v1',
  'flower-sage': 'flower-hummingbird-sage-v1',
  'flower-buckwheat': 'flower-california-buckwheat-v1',
  'flower-lupine': 'flower-silver-bush-lupine-v1',
} as const satisfies Record<string, YardAssetKey>
```

- [ ] **Step 2: Add failing asset contract tests**

Create `src/scene/yardAssets.test.ts`:

```ts
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { flowerAssetById, yardAssetManifest, YARD_ASSET_SOURCE_ID } from './yardAssets'

type SourceRegister = {
  sources: Array<{
    id: string
    reviewStatus: string
    runtimePaths: string[]
  }>
}

function readGlbJsonChunk(file: Buffer): { nodes?: Array<{ name?: string }> } {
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

describe('yard asset manifest', () => {
  it('maps every current flower id to a flower asset', () => {
    expect(flowerAssetById).toEqual({
      'flower-poppy': 'flower-california-poppy-v1',
      'flower-sage': 'flower-hummingbird-sage-v1',
      'flower-buckwheat': 'flower-california-buckwheat-v1',
      'flower-lupine': 'flower-silver-bush-lupine-v1',
    })
  })

  it('uses one source id for generated fallback runtime assets', () => {
    expect(new Set(Object.values(yardAssetManifest).map((asset) => asset.sourceId))).toEqual(
      new Set([YARD_ASSET_SOURCE_ID]),
    )
  })

  it('has a source-register entry covering every runtime yard asset', () => {
    const register = JSON.parse(
      readFileSync(join(process.cwd(), 'docs/assets/bee-flyer-asset-source-register.json'), 'utf8'),
    ) as SourceRegister
    const source = register.sources.find((candidate) => candidate.id === YARD_ASSET_SOURCE_ID)

    expect(source?.reviewStatus).toBe('approved-runtime')
    expect(source?.runtimePaths.sort()).toEqual(
      Object.values(yardAssetManifest)
        .map((asset) => asset.path.replace(/^\//, 'public/'))
        .sort(),
    )
  })

  it('ships valid compact GLBs with stable root node names', () => {
    for (const asset of Object.values(yardAssetManifest)) {
      const assetPath = join(process.cwd(), 'public', asset.path)

      expect(existsSync(assetPath), `${asset.key} should exist at ${asset.path}`).toBe(true)

      const file = readFileSync(assetPath)
      const gltf = readGlbJsonChunk(file)
      const nodeNames = new Set(gltf.nodes?.map((node) => node.name).filter(Boolean))

      expect(file.length, `${asset.key} should stay below ${asset.maxBytes} bytes`).toBeLessThan(asset.maxBytes)
      expect(nodeNames.has(asset.rootNode), `${asset.key} should include ${asset.rootNode}`).toBe(true)
    }
  })
})
```

- [ ] **Step 3: Run the focused tests and verify failure**

Run:

```bash
npm run test -- src/scene/yardAssets.test.ts
```

Expected: fails because the generated GLB files do not exist yet and the source register still marks `bee-flyer-procedural-yard-v1` as `approved-source`.

- [ ] **Step 4: Commit Task 2**

Do not commit failing tests by themselves unless the project is explicitly in a TDD checkpoint branch. If using subagent-driven development, keep this task uncommitted until Task 3 makes the tests pass, then commit Task 2 and Task 3 together.

## Task 3: Generate Yard Fallback GLBs And Approve Them In The Register

**Files:**
- Create: `scripts/generate-yard-glbs.mjs`
- Modify: `package.json`
- Modify: `docs/assets/bee-flyer-asset-source-register.json`
- Generate: `public/assets/yard/generated/*.glb`

- [ ] **Step 1: Add the yard GLB generator**

Create `scripts/generate-yard-glbs.mjs`:

```js
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

class NodeFileReader {
  result = null
  onloadend = null

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

globalThis.FileReader = globalThis.FileReader ?? NodeFileReader

const materials = {
  leafA: new MeshStandardMaterial({ color: '#4c773f', roughness: 0.92 }),
  leafB: new MeshStandardMaterial({ color: '#6b8f4a', roughness: 0.94 }),
  stem: new MeshStandardMaterial({ color: '#4f7d3e', roughness: 0.84 }),
  poppy: new MeshStandardMaterial({ color: '#f0a436', emissive: '#a95d12', emissiveIntensity: 0.08, roughness: 0.62, side: DoubleSide }),
  sage: new MeshStandardMaterial({ color: '#9a7ad7', emissive: '#4f3c89', emissiveIntensity: 0.08, roughness: 0.66, side: DoubleSide }),
  buckwheat: new MeshStandardMaterial({ color: '#efe6c8', emissive: '#776b4f', emissiveIntensity: 0.06, roughness: 0.7, side: DoubleSide }),
  lupine: new MeshStandardMaterial({ color: '#7f8bdc', emissive: '#34418f', emissiveIntensity: 0.08, roughness: 0.66, side: DoubleSide }),
  terracotta: new MeshStandardMaterial({ color: '#9b5335', roughness: 0.88 }),
  soil: new MeshStandardMaterial({ color: '#3b2a1d', roughness: 0.96 }),
  wood: new MeshStandardMaterial({ color: '#6b432d', roughness: 0.82 }),
  darkWood: new MeshStandardMaterial({ color: '#4d2f24', roughness: 0.86 }),
  poolStone: new MeshStandardMaterial({ color: '#d4c7b2', roughness: 0.72 }),
  wicker: new MeshStandardMaterial({ color: '#8a6b52', roughness: 0.86 }),
}

function mesh(name, geometry, material, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const item = new Mesh(geometry, material)
  item.name = name
  item.position.set(...position)
  item.rotation.set(...rotation)
  item.scale.set(...scale)
  item.castShadow = true
  item.receiveShadow = true
  return item
}

function petal(name, material, angle, radius, scale = [0.2, 0.035, 0.34]) {
  return mesh(name, new SphereGeometry(1, 12, 8), material, {
    position: [Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius],
    rotation: [0.18, -angle, 0],
    scale,
  })
}

function flowerCluster(rootName, material, count, radius, height = 0.48) {
  const root = new Group()
  root.name = rootName
  root.add(mesh(`${rootName}_Stem`, new CylinderGeometry(0.025, 0.04, 0.9, 8), materials.stem, { position: [0, 0.22, 0] }))
  root.add(mesh(`${rootName}_LeafA`, new SphereGeometry(1, 10, 6), materials.leafA, { position: [-0.14, 0.18, 0.08], scale: [0.22, 0.035, 0.1], rotation: [0.2, 0, -0.45] }))
  root.add(mesh(`${rootName}_LeafB`, new SphereGeometry(1, 10, 6), materials.leafB, { position: [0.14, 0.24, -0.04], scale: [0.2, 0.035, 0.09], rotation: [0.18, 0, 0.45] }))
  for (let i = 0; i < count; i += 1) {
    root.add(petal(`${rootName}_Petal_${i + 1}`, material, (Math.PI * 2 * i) / count, radius))
  }
  root.add(mesh(`${rootName}_Center`, new SphereGeometry(0.08, 10, 8), materials.soil, { position: [0, height, 0], scale: [1, 0.72, 1] }))
  return root
}

function buildPoppy() {
  const root = flowerCluster('Yard_Flower_CaliforniaPoppy_Root', materials.poppy, 5, 0.18, 0.48)
  root.scale.set(1.35, 1.35, 1.35)
  return root
}

function buildSage() {
  const root = new Group()
  root.name = 'Yard_Flower_HummingbirdSage_Root'
  root.add(mesh('Yard_Flower_HummingbirdSage_Stem', new CylinderGeometry(0.026, 0.04, 1.1, 8), materials.stem, { position: [0, 0.35, 0] }))
  for (let i = 0; i < 7; i += 1) {
    root.add(mesh(`Yard_Flower_HummingbirdSage_Bloom_${i + 1}`, new SphereGeometry(0.12, 10, 8), materials.sage, { position: [Math.sin(i) * 0.16, 0.56 + i * 0.08, Math.cos(i) * 0.12], scale: [0.9, 0.62, 1.2] }))
  }
  return root
}

function buildBuckwheat() {
  const root = new Group()
  root.name = 'Yard_Flower_CaliforniaBuckwheat_Root'
  root.add(mesh('Yard_Flower_CaliforniaBuckwheat_Stem', new CylinderGeometry(0.028, 0.045, 1, 8), materials.stem, { position: [0, 0.32, 0] }))
  for (let i = 0; i < 9; i += 1) {
    root.add(mesh(`Yard_Flower_CaliforniaBuckwheat_Cluster_${i + 1}`, new SphereGeometry(0.09, 10, 8), materials.buckwheat, { position: [Math.cos(i * 1.7) * 0.24, 0.62 + (i % 3) * 0.05, Math.sin(i * 1.7) * 0.2], scale: [1, 0.82, 1] }))
  }
  return root
}

function buildLupine() {
  const root = new Group()
  root.name = 'Yard_Flower_SilverBushLupine_Root'
  root.add(mesh('Yard_Flower_SilverBushLupine_Stem', new CylinderGeometry(0.026, 0.045, 1.15, 8), materials.stem, { position: [0, 0.38, 0] }))
  for (let i = 0; i < 8; i += 1) {
    root.add(mesh(`Yard_Flower_SilverBushLupine_Bloom_${i + 1}`, new SphereGeometry(0.11, 10, 8), materials.lupine, { position: [Math.sin(i * 1.4) * 0.13, 0.55 + i * 0.07, Math.cos(i * 1.4) * 0.1], scale: [0.78, 0.58, 1.15] }))
  }
  return root
}

function buildShrub() {
  const root = new Group()
  root.name = 'Yard_GardenShrub_Root'
  root.add(mesh('Yard_GardenShrub_MassA', new SphereGeometry(0.68, 16, 10), materials.leafA, { position: [-0.15, 0.45, 0] }))
  root.add(mesh('Yard_GardenShrub_MassB', new SphereGeometry(0.58, 16, 10), materials.leafB, { position: [0.42, 0.52, -0.2] }))
  root.add(mesh('Yard_GardenShrub_MassC', new SphereGeometry(0.5, 16, 10), materials.leafA, { position: [-0.42, 0.5, 0.18] }))
  return root
}

function buildPot() {
  const root = new Group()
  root.name = 'Yard_TerracottaPot_Root'
  root.add(mesh('Yard_TerracottaPot_Body', new CylinderGeometry(0.5, 0.36, 0.72, 18), materials.terracotta, { position: [0, 0.36, 0] }))
  root.add(mesh('Yard_TerracottaPot_Rim', new TorusGeometry(0.5, 0.04, 8, 22), materials.terracotta, { position: [0, 0.72, 0], rotation: [Math.PI / 2, 0, 0] }))
  root.add(mesh('Yard_TerracottaPot_Soil', new CylinderGeometry(0.43, 0.43, 0.04, 18), materials.soil, { position: [0, 0.74, 0] }))
  root.add(mesh('Yard_TerracottaPot_PlantA', new SphereGeometry(0.34, 12, 8), materials.leafA, { position: [0, 1.03, 0], scale: [1, 0.72, 1] }))
  root.add(mesh('Yard_TerracottaPot_PlantB', new SphereGeometry(0.24, 12, 8), materials.leafB, { position: [0.25, 1.08, -0.12], scale: [1, 0.66, 1] }))
  return root
}

function buildPatioChair() {
  const root = new Group()
  root.name = 'Yard_PatioChair_Root'
  root.add(mesh('Yard_PatioChair_Seat', new BoxGeometry(0.9, 0.12, 0.85), materials.wicker, { position: [0, 0.48, 0] }))
  root.add(mesh('Yard_PatioChair_Back', new BoxGeometry(0.9, 0.86, 0.12), materials.wicker, { position: [0, 0.88, 0.42], rotation: [-0.18, 0, 0] }))
  for (const [index, x, z] of [[1, -0.36, -0.3], [2, 0.36, -0.3], [3, -0.36, 0.3], [4, 0.36, 0.3]]) {
    root.add(mesh(`Yard_PatioChair_Leg_${index}`, new CylinderGeometry(0.025, 0.035, 0.5, 6), materials.darkWood, { position: [x, 0.23, z] }))
  }
  return root
}

function buildDeckRail() {
  const root = new Group()
  root.name = 'Yard_DeckRail_Root'
  root.add(mesh('Yard_DeckRail_Top', new BoxGeometry(1.8, 0.12, 0.12), materials.darkWood, { position: [0, 0.95, 0] }))
  for (let i = 0; i < 4; i += 1) {
    root.add(mesh(`Yard_DeckRail_Slat_${i + 1}`, new BoxGeometry(0.08, 0.88, 0.08), materials.wood, { position: [-0.66 + i * 0.44, 0.5, 0] }))
  }
  return root
}

function buildPergolaAccent() {
  const root = new Group()
  root.name = 'Yard_PergolaAccent_Root'
  root.add(mesh('Yard_PergolaAccent_BeamA', new BoxGeometry(1.8, 0.12, 0.16), materials.wood, { position: [0, 0.95, 0] }))
  root.add(mesh('Yard_PergolaAccent_BeamB', new BoxGeometry(0.16, 0.12, 1.2), materials.wood, { position: [0, 1.08, 0] }))
  return root
}

function buildPoolCoping() {
  const root = new Group()
  root.name = 'Yard_PoolCoping_Root'
  root.add(mesh('Yard_PoolCoping_LongA', new BoxGeometry(1.6, 0.08, 0.16), materials.poolStone, { position: [0, 0.04, -0.42] }))
  root.add(mesh('Yard_PoolCoping_LongB', new BoxGeometry(1.6, 0.08, 0.16), materials.poolStone, { position: [0, 0.04, 0.42] }))
  root.add(mesh('Yard_PoolCoping_ShortA', new BoxGeometry(0.16, 0.08, 0.7), materials.poolStone, { position: [-0.72, 0.04, 0] }))
  root.add(mesh('Yard_PoolCoping_ShortB', new BoxGeometry(0.16, 0.08, 0.7), materials.poolStone, { position: [0.72, 0.04, 0] }))
  return root
}

const assetBuilders = {
  'flower-california-poppy-v1': buildPoppy,
  'flower-hummingbird-sage-v1': buildSage,
  'flower-california-buckwheat-v1': buildBuckwheat,
  'flower-silver-bush-lupine-v1': buildLupine,
  'garden-shrub-v1': buildShrub,
  'terracotta-pot-v1': buildPot,
  'patio-chair-v1': buildPatioChair,
  'deck-rail-v1': buildDeckRail,
  'pergola-accent-v1': buildPergolaAccent,
  'pool-coping-v1': buildPoolCoping,
}

const exporter = new GLTFExporter()

for (const [key, build] of Object.entries(assetBuilders)) {
  const outputPath = resolve(`public/assets/yard/generated/${key}.glb`)
  const result = await exporter.parseAsync(build(), {
    binary: true,
    trs: true,
    onlyVisible: true,
    truncateDrawRange: true,
  })
  const buffer = Buffer.from(result)
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, buffer)
  console.log(`Wrote ${outputPath} (${buffer.length} bytes)`)
}
```

- [ ] **Step 2: Add the yard generator script to `package.json`**

Modify the `scripts` object in `package.json` after `scripts/generate-yard-glbs.mjs` exists:

```json
{
  "scripts": {
    "assets:bee": "node scripts/generate-bee-glb.mjs",
    "assets:validate": "node scripts/validate-asset-register.mjs",
    "assets:yard": "node scripts/generate-yard-glbs.mjs",
    "dev": "vite --host 127.0.0.1",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "lint": "tsc -b --pretty false"
  }
}
```

- [ ] **Step 3: Generate the fallback assets**

Run:

```bash
npm run assets:yard
```

Expected: writes 10 GLB files under `public/assets/yard/generated/`.

- [ ] **Step 4: Approve the generated runtime assets in the source register**

Update the `bee-flyer-procedural-yard-v1` source in `docs/assets/bee-flyer-asset-source-register.json`:

```json
{
  "id": "bee-flyer-procedural-yard-v1",
  "assetName": "Bee Flyer Procedural Yard Fallback GLBs",
  "sourceUrl": "repo:scripts/generate-yard-glbs.mjs",
  "author": "Bee Flyer",
  "vendor": "repo",
  "licenseName": "Project-owned",
  "licenseUrl": "repo:LICENSE",
  "commercialUse": true,
  "attributionRequired": false,
  "redistributionAllowed": true,
  "rawSourceRedistributable": true,
  "originalFormat": "Three.js procedural source",
  "runtimeFormat": "GLB",
  "runtimePaths": [
    "public/assets/yard/generated/flower-california-poppy-v1.glb",
    "public/assets/yard/generated/flower-hummingbird-sage-v1.glb",
    "public/assets/yard/generated/flower-california-buckwheat-v1.glb",
    "public/assets/yard/generated/flower-silver-bush-lupine-v1.glb",
    "public/assets/yard/generated/garden-shrub-v1.glb",
    "public/assets/yard/generated/terracotta-pot-v1.glb",
    "public/assets/yard/generated/patio-chair-v1.glb",
    "public/assets/yard/generated/deck-rail-v1.glb",
    "public/assets/yard/generated/pergola-accent-v1.glb",
    "public/assets/yard/generated/pool-coping-v1.glb"
  ],
  "optimizationSteps": [
    "Generated directly as compact GLB via Three.js GLTFExporter",
    "Validated by src/scene/yardAssets.test.ts"
  ],
  "fileSizeBytes": null,
  "styleFit": "Fallback source for flowers, shrubs, potted plants, patio props, and structural accents when third-party assets are not selected or fail intake.",
  "attributionText": "",
  "reviewStatus": "approved-runtime"
}
```

Keep the other source entries unchanged.

- [ ] **Step 5: Run asset validation and focused tests**

Run:

```bash
npm run assets:validate
npm run test -- src/scene/yardAssets.test.ts
```

Expected: both pass.

- [ ] **Step 6: Commit Task 2 and Task 3 together**

```bash
git add docs/assets/bee-flyer-asset-source-register.json package.json scripts/generate-yard-glbs.mjs src/scene/yardAssets.ts src/scene/yardAssets.test.ts public/assets/yard/generated
git commit -m "feat: add yard visual asset pipeline"
```

## Task 4: Add Pure Yard Visual Layout Data

**Files:**
- Create: `src/scene/yardVisualLayout.ts`
- Create: `src/scene/yardVisualLayout.test.ts`

- [ ] **Step 1: Create layout data**

Create `src/scene/yardVisualLayout.ts`:

```ts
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
  { id: 'shrub-pool-left', asset: 'garden-shrub-v1', position: { x: -11.2, y: 0.8, z: -5.2 }, rotationY: 0.4, scale: 1.35, role: 'garden-bed' },
  { id: 'shrub-shed-bed', asset: 'garden-shrub-v1', position: { x: -7.8, y: 0.8, z: -8.2 }, rotationY: -0.2, scale: 1.1, role: 'garden-bed' },
  { id: 'shrub-deck-edge', asset: 'garden-shrub-v1', position: { x: 11.2, y: 0.8, z: -4.4 }, rotationY: 0.8, scale: 1.2, role: 'garden-bed' },
  { id: 'shrub-sage-side', asset: 'garden-shrub-v1', position: { x: 10.8, y: 0.8, z: 5.2 }, rotationY: -0.7, scale: 1.05, role: 'garden-bed' },
  { id: 'shrub-poppy-back', asset: 'garden-shrub-v1', position: { x: -12.1, y: 0.8, z: 8.1 }, rotationY: 0.1, scale: 1.18, role: 'garden-bed' },
  { id: 'pot-patio-pink', asset: 'terracotta-pot-v1', position: { x: 8.2, y: 0, z: 6.1 }, rotationY: -0.4, scale: 1, role: 'potted-plant' },
  { id: 'pot-patio-purple', asset: 'terracotta-pot-v1', position: { x: 10.1, y: 0, z: 3.7 }, rotationY: 0.6, scale: 0.92, role: 'potted-plant' },
  { id: 'pot-poppy-corner', asset: 'terracotta-pot-v1', position: { x: -10.6, y: 0, z: 8.8 }, rotationY: 0.2, scale: 0.88, role: 'potted-plant' },
  { id: 'chair-patio-readable', asset: 'patio-chair-v1', position: { x: 6.1, y: 0.1, z: 3.1 }, rotationY: -0.65, scale: 1.1, role: 'patio-prop' },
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
```

- [ ] **Step 2: Add layout tests**

Create `src/scene/yardVisualLayout.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { backyardLevel } from '../game/level'
import { yardAssetManifest } from './yardAssets'
import { placementsWithinBounds, yardDressingPlacements } from './yardVisualLayout'

describe('yard visual layout', () => {
  it('keeps placement ids unique', () => {
    const ids = yardDressingPlacements.map((placement) => placement.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('only references assets from the yard manifest', () => {
    for (const placement of yardDressingPlacements) {
      expect(yardAssetManifest[placement.asset], placement.id).toBeDefined()
    }
  })

  it('keeps visual dressing inside current free-roam bounds', () => {
    expect(placementsWithinBounds(backyardLevel)).toBe(true)
  })

  it('covers garden, pot, structure, and patio-prop roles', () => {
    expect(new Set(yardDressingPlacements.map((placement) => placement.role))).toEqual(
      new Set(['garden-bed', 'potted-plant', 'structure', 'patio-prop']),
    )
  })
})
```

- [ ] **Step 3: Run focused tests**

Run:

```bash
npm run test -- src/scene/yardVisualLayout.test.ts
```

Expected: tests pass.

- [ ] **Step 4: Commit Task 4**

```bash
git add src/scene/yardVisualLayout.ts src/scene/yardVisualLayout.test.ts
git commit -m "feat: map free-roam yard visual dressing"
```

## Task 5: Add Reusable Yard GLB Loader

**Files:**
- Create: `src/scene/YardAsset.tsx`

- [ ] **Step 1: Create `YardAssetModel`**

Create `src/scene/YardAsset.tsx`:

```tsx
import { useGLTF } from '@react-three/drei'
import { Suspense, useMemo, type ReactNode } from 'react'
import { type Group, type Mesh, type Object3D } from 'three'
import { yardAssetManifest, type YardAssetKey } from './yardAssets'

type YardAssetModelProps = {
  asset: YardAssetKey
  position?: [number, number, number]
  rotationY?: number
  scale?: number
  fallback?: ReactNode
}

function normalizeRuntimeModel(object: Object3D) {
  object.traverse((node) => {
    const mesh = node as Mesh
    if (mesh.isMesh) {
      mesh.castShadow = true
      mesh.receiveShadow = true
    }
  })
}

function YardGltf({ asset }: { asset: YardAssetKey }) {
  const definition = yardAssetManifest[asset]
  const gltf = useGLTF(definition.path)
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true) as Group
    normalizeRuntimeModel(clone)
    return clone
  }, [gltf.scene])

  return <primitive object={model} />
}

export function YardAssetModel({
  asset,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  fallback = null,
}: YardAssetModelProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Suspense fallback={fallback}>
        <YardGltf asset={asset} />
      </Suspense>
    </group>
  )
}

for (const asset of Object.values(yardAssetManifest)) {
  useGLTF.preload(asset.path)
}
```

- [ ] **Step 2: Run typecheck**

Run:

```bash
npm run lint
```

Expected: TypeScript passes.

- [ ] **Step 3: Commit Task 5**

```bash
git add src/scene/YardAsset.tsx
git commit -m "feat: add yard asset loader"
```

## Task 6: Add Whole-Yard Dressing Layer

**Files:**
- Create: `src/scene/YardDressing.tsx`
- Modify: `src/scene/GameScene.tsx`

- [ ] **Step 1: Create `YardDressing`**

Create `src/scene/YardDressing.tsx`:

```tsx
import type { BackyardLevel } from '../game/types'
import { YardAssetModel } from './YardAsset'
import { yardDressingPlacements } from './yardVisualLayout'

type YardDressingProps = {
  level: BackyardLevel
}

export function YardDressing({ level }: YardDressingProps) {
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
        <planeGeometry args={[level.bounds.max.x - level.bounds.min.x, level.bounds.max.z - level.bounds.min.z]} />
        <meshStandardMaterial color="#7f6048" roughness={0.94} />
      </mesh>
    </group>
  )
}
```

- [ ] **Step 2: Wire `YardDressing` into the scene**

Modify `src/scene/GameScene.tsx` imports:

```tsx
import { YardDressing } from './YardDressing'
```

Then render it after `<BackyardBlockout level={state.level} />`:

```tsx
      <BackyardBlockout level={state.level} />
      <YardDressing level={state.level} />
      <Collectibles level={state.level} />
```

- [ ] **Step 3: Run focused checks**

Run:

```bash
npm run lint
npm run test -- src/scene/yardAssets.test.ts src/scene/yardVisualLayout.test.ts
```

Expected: all checks pass.

- [ ] **Step 4: Commit Task 6**

```bash
git add src/scene/YardDressing.tsx src/scene/GameScene.tsx
git commit -m "feat: render full yard dressing"
```

## Task 7: Upgrade Flower Target Visuals Without Changing Gameplay

**Files:**
- Modify: `src/scene/Collectibles.tsx`
- Test: `src/scene/yardAssets.test.ts`

- [ ] **Step 1: Replace flower blobs with species assets**

Replace `src/scene/Collectibles.tsx` with:

```tsx
import type { BackyardLevel, FlowerTier } from '../game/types'
import { YardAssetModel } from './YardAsset'
import { flowerAssetById } from './yardAssets'

const flowerColors: Record<FlowerTier, string> = {
  1: '#f4c84a',
  2: '#9d7cf4',
  3: '#f8f2dc',
}

function flowerScale(tier: FlowerTier, completed: boolean, deliveryProgress: number): number {
  const tierScale = tier === 3 ? 1.2 : tier === 2 ? 1.08 : 1
  const progressScale = 1 + deliveryProgress * 0.16
  return completed ? tierScale * 0.92 : tierScale * progressScale
}

export function Collectibles({ level }: { level: BackyardLevel }) {
  return (
    <group>
      {level.pollen.map((pollen) =>
        pollen.collected ? null : (
          <mesh key={pollen.id} castShadow position={[pollen.position.x, pollen.position.y, pollen.position.z]}>
            <sphereGeometry args={[0.16, 16, 12]} />
            <meshStandardMaterial color="#ffe27a" emissive="#f4c84a" emissiveIntensity={0.8} roughness={0.36} />
          </mesh>
        ),
      )}

      {level.flowers.map((flower) => {
        const color = flowerColors[flower.tier]
        const asset = flowerAssetById[flower.id]

        return (
          <group key={flower.id} position={[flower.position.x, flower.position.y, flower.position.z]}>
            <YardAssetModel asset={asset} scale={flowerScale(flower.tier, flower.completed, flower.deliveryProgress)} />

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <ringGeometry args={[flower.radius * 0.85, flower.radius, 32]} />
              <meshBasicMaterial color={color} transparent opacity={flower.completed ? 0.08 : 0.22} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
```

- [ ] **Step 2: Run existing gameplay and UI tests**

Run:

```bash
npm run test -- src/game/simulation.test.ts src/ui/ui.test.tsx src/scene/yardAssets.test.ts
```

Expected: all tests pass. This confirms gameplay state and HUD semantics remain unchanged while flower rendering changes.

- [ ] **Step 3: Commit Task 7**

```bash
git add src/scene/Collectibles.tsx
git commit -m "feat: render species flower assets"
```

## Task 8: Improve Base Yard Materials And Atmosphere

**Files:**
- Modify: `src/scene/BackyardBlockout.tsx`
- Modify: `src/scene/GameScene.tsx`

- [ ] **Step 1: Update base materials in `BackyardBlockout`**

Modify `src/scene/BackyardBlockout.tsx`:

- Change the ground material from flat brick red to a warmer patio/soil blend:

```tsx
<meshStandardMaterial color="#8a6048" roughness={0.92} />
```

- Change the pool obstacle style to improve material response:

```ts
'pool-water': { color: '#1fa6b8', roughness: 0.08, metalness: 0.02, opacity: 0.68 },
```

- Keep the invisible collision meshes and obstacle positions unchanged.

- [ ] **Step 2: Tune atmosphere in `GameScene`**

Modify the visual setup in `src/scene/GameScene.tsx`:

```tsx
      <color attach="background" args={['#dfe8df']} />
      <fog attach="fog" args={['#dfe8df', 18, 38]} />
      <Sky sunPosition={[5, 8, 2]} turbidity={3.5} rayleigh={1.4} />
      <ambientLight intensity={0.58} />
      <directionalLight castShadow position={[6, 10, 4]} intensity={2.35} shadow-mapSize={[2048, 2048]} />
```

- [ ] **Step 3: Run scene-focused checks**

Run:

```bash
npm run lint
npm run test -- src/scene/yardAssets.test.ts src/scene/yardVisualLayout.test.ts
```

Expected: all checks pass.

- [ ] **Step 4: Commit Task 8**

```bash
git add src/scene/BackyardBlockout.tsx src/scene/GameScene.tsx
git commit -m "feat: tune yard materials and atmosphere"
```

## Task 9: Add Browser Visual Smoke Evidence

**Files:**
- Modify: `e2e/smoke.spec.ts`

- [ ] **Step 1: Add visual evidence to the gameplay smoke test**

Modify the `starts the game and shows compact HUD` test in `e2e/smoke.spec.ts`:

```ts
test('starts the game and shows compact HUD', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByLabel('Game HUD')).toBeVisible()
  await expect(page.getByText('Pollen 0/5')).toBeVisible()
  await expect(page.getByLabel('Pollen sense heat map')).toBeVisible()

  const screenshot = await page.screenshot({ fullPage: true })
  test.info().attach('full-yard-visual-pass-gameplay.png', {
    body: screenshot,
    contentType: 'image/png',
  })
})
```

- [ ] **Step 2: Add a canvas size/readiness assertion**

Add this assertion before the screenshot attachment:

```ts
  const canvasBox = await page.locator('canvas').boundingBox()
  expect(canvasBox?.width).toBeGreaterThan(300)
  expect(canvasBox?.height).toBeGreaterThan(300)
```

- [ ] **Step 3: Run Playwright**

Run:

```bash
npm run test:e2e
```

Expected: 3 Playwright tests pass and the gameplay test attaches `full-yard-visual-pass-gameplay.png`.

- [ ] **Step 4: Commit Task 9**

```bash
git add e2e/smoke.spec.ts
git commit -m "test: capture full yard visual smoke evidence"
```

## Task 10: Full Verification And Manual Visual Review

**Files:**
- No required source changes unless verification finds issues.

- [ ] **Step 1: Run full automated checks**

Run:

```bash
npm run assets:validate
npm run test
npm run lint
npm run test:e2e
npm run build
```

Expected:

- Asset register validation passes.
- Vitest passes all test files.
- TypeScript passes.
- Playwright passes all browser tests.
- Production build succeeds.

- [ ] **Step 2: Start the local dev server**

Run:

```bash
npm run dev -- --port 4173
```

Expected: Vite serves the game at `http://127.0.0.1:4173`.

- [ ] **Step 3: Browser visual review**

Open `http://127.0.0.1:4173`, start the game, and inspect the free-roam yard.

Acceptance checklist:

- Flowers are visibly richer than the old sphere targets.
- Garden beds, shrubs, potted plants, and planter areas make the whole yard feel more alive.
- Pool, patio, deck/pergola, furniture, fence/shed, and lighting read as a coherent backyard.
- The level still feels free-roam, not corridor-gated.
- Pollen and flower delivery rings remain readable from the chase camera.
- HUD does not cover the improved playfield.
- Collision blockers still match visual expectations closely enough for this prototype.

- [ ] **Step 4: Narrow viewport review**

Use a narrower browser viewport around `390x844`.

Expected:

- HUD remains readable.
- The canvas stays visible and nonblank.
- Persistent UI does not obscure the center or lower-middle playfield.

- [ ] **Step 5: Optional tuning commit**

If the review finds only visual tuning issues, make targeted changes to `src/scene/BackyardBlockout.tsx`, `src/scene/YardDressing.tsx`, `src/scene/yardVisualLayout.ts`, or `src/scene/GameScene.tsx`, then rerun:

```bash
npm run test
npm run lint
npm run test:e2e
npm run build
```

Commit fixes:

```bash
git add src/scene/BackyardBlockout.tsx src/scene/YardDressing.tsx src/scene/yardVisualLayout.ts src/scene/GameScene.tsx e2e/smoke.spec.ts
git commit -m "fix: tune full yard visual pass"
```

If no fixes are needed, do not create an empty commit.

## Final Acceptance

- `npm run assets:validate` passes.
- `npm run test` passes.
- `npm run lint` passes.
- `npm run test:e2e` passes.
- `npm run build` passes.
- Runtime yard GLBs exist under `public/assets/yard/generated`.
- Every runtime yard GLB is covered by `docs/assets/bee-flyer-asset-source-register.json`.
- The whole current yard looks materially better while preserving existing gameplay behavior.
- Manual screenshot/browser review confirms the scene reads as a photo-backed macro backyard with pollinator-rich garden detail.

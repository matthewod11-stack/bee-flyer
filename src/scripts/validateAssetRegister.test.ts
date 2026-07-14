import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const validatorPath = join(process.cwd(), 'scripts/validate-asset-register.mjs')
const tempDirs: string[] = []

function source(overrides: Record<string, unknown> = {}) {
  return {
    id: 'test-source',
    assetName: 'Test Source',
    sourceUrl: 'repo:test',
    author: 'Bee Flyer',
    vendor: 'repo',
    licenseName: 'Project-owned',
    licenseUrl: 'repo:LICENSE',
    commercialUse: true,
    attributionRequired: false,
    redistributionAllowed: true,
    rawSourceRedistributable: true,
    originalFormat: 'procedural',
    runtimeFormat: 'GLB',
    runtimePaths: [],
    optimizationSteps: [],
    fileSizeBytes: null,
    styleFit: 'Test fixture.',
    attributionText: '',
    reviewStatus: 'approved-source',
    ...overrides,
  }
}

function register(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    project: 'Bee Flyer',
    updated: '2026-06-16',
    sources: [source()],
    ...overrides,
  }
}

function makeProject(registerData: unknown) {
  return makeProjectWithRegisterText(`${JSON.stringify(registerData, null, 2)}\n`)
}

function makeProjectWithRegisterText(registerText: string) {
  const projectRoot = mkdtempSync(join(tmpdir(), 'bee-asset-register-'))
  tempDirs.push(projectRoot)

  const registerPath = join(projectRoot, 'docs/assets/bee-flyer-asset-source-register.json')
  mkdirSync(dirname(registerPath), { recursive: true })
  writeFileSync(registerPath, registerText)

  return projectRoot
}

function runValidator(registerData: unknown, prepareProject?: (projectRoot: string) => void) {
  const projectRoot = makeProject(registerData)
  prepareProject?.(projectRoot)

  return spawnSync(process.execPath, [validatorPath], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
}

function runValidatorWithRegisterText(registerText: string, prepareProject?: (projectRoot: string) => void) {
  const projectRoot = makeProjectWithRegisterText(registerText)
  prepareProject?.(projectRoot)

  return spawnSync(process.execPath, [validatorPath], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('asset source register validator', () => {
  it('accepts a valid source register', () => {
    const result = runValidator(register())

    expect(result.status).toBe(0)
    expect(result.stdout).toContain('Validated 1 asset source entries')
  })

  it('reports a controlled validation failure when the register root is not an object', () => {
    const result = runValidator(null)

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: register must be an object')
    expect(result.stderr).not.toContain('TypeError')
  })

  it('reports a controlled validation failure for malformed JSON', () => {
    const result = runValidatorWithRegisterText('{"version":')

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: register JSON is invalid')
    expect(result.stderr).not.toContain('SyntaxError')
  })

  it('reports a controlled validation failure when sources is not an array', () => {
    const result = runValidator(register({ sources: {} }))

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: sources must be a non-empty array')
    expect(result.stderr).not.toContain('TypeError')
  })

  it('reports a controlled validation failure for non-object source entries', () => {
    const result = runValidator(register({ sources: [null] }))

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: source at index 0 must be an object')
    expect(result.stderr).not.toContain('TypeError')
  })

  it('rejects approved runtime paths that resolve outside public assets', () => {
    const result = runValidator(
      register({
        sources: [
          source({
            reviewStatus: 'approved-runtime',
            runtimePaths: ['public/assets/../outside.glb'],
            optimizationSteps: ['Optimized fixture asset'],
          }),
        ],
      }),
      (projectRoot) => {
        const outsidePath = join(projectRoot, 'public/outside.glb')
        mkdirSync(dirname(outsidePath), { recursive: true })
        writeFileSync(outsidePath, 'not a real glb, but non-empty')
      },
    )

    expect(result.status).toBe(1)
    expect(result.stderr).toContain(
      'Asset register validation failed: test-source runtime path must stay under public/assets: public/assets/../outside.glb',
    )
  })

  it('rejects approved runtime paths that point to directories', () => {
    const result = runValidator(
      register({
        sources: [
          source({
            reviewStatus: 'approved-runtime',
            runtimePaths: ['public/assets/runtime-dir'],
            optimizationSteps: ['Optimized fixture asset'],
          }),
        ],
      }),
      (projectRoot) => {
        mkdirSync(join(projectRoot, 'public/assets/runtime-dir'), { recursive: true })
      },
    )

    expect(result.status).toBe(1)
    expect(result.stderr).toContain(
      'Asset register validation failed: test-source runtime path must be a file: public/assets/runtime-dir',
    )
    expect(result.stderr).not.toContain('TypeError')
  })

  it('rejects approved runtime paths that are symlinks', () => {
    const projectRoot = makeProject(
      register({
        sources: [
          source({
            reviewStatus: 'approved-runtime',
            runtimePaths: ['public/assets/linked.glb'],
            optimizationSteps: ['Optimized fixture asset'],
          }),
        ],
      }),
    )
    const outsidePath = join(projectRoot, 'outside-target.glb')
    const linkPath = join(projectRoot, 'public/assets/linked.glb')
    mkdirSync(dirname(linkPath), { recursive: true })
    writeFileSync(outsidePath, 'not a real glb, but non-empty')

    try {
      symlinkSync(outsidePath, linkPath)
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code === 'EACCES' || code === 'ENOTSUP' || code === 'EPERM') {
        return
      }
      throw error
    }

    const result = spawnSync(process.execPath, [validatorPath], {
      cwd: projectRoot,
      encoding: 'utf8',
    })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain(
      'Asset register validation failed: test-source runtime path must not be a symlink: public/assets/linked.glb',
    )
    expect(result.stderr).not.toContain('TypeError')
  })

  it('rejects approved runtime paths whose symlinked parent escapes public assets', () => {
    const outsideDir = mkdtempSync(join(tmpdir(), 'bee-outside-assets-'))
    tempDirs.push(outsideDir)

    const projectRoot = makeProject(
      register({
        sources: [
          source({
            reviewStatus: 'approved-runtime',
            runtimePaths: ['public/assets/linked-dir/external.glb'],
            optimizationSteps: ['Optimized fixture asset'],
          }),
        ],
      }),
    )
    const publicAssetsPath = join(projectRoot, 'public/assets')
    const linkPath = join(publicAssetsPath, 'linked-dir')
    mkdirSync(publicAssetsPath, { recursive: true })
    writeFileSync(join(outsideDir, 'external.glb'), 'not a real glb, but non-empty')

    try {
      symlinkSync(outsideDir, linkPath)
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code === 'EACCES' || code === 'ENOTSUP' || code === 'EPERM') {
        return
      }
      throw error
    }

    const result = spawnSync(process.execPath, [validatorPath], {
      cwd: projectRoot,
      encoding: 'utf8',
    })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain(
      'Asset register validation failed: test-source runtime path must stay under public/assets after resolving symlinks: public/assets/linked-dir/external.glb',
    )
    expect(result.stderr).not.toContain('TypeError')
  })

  it('requires the register updated date to use YYYY-MM-DD', () => {
    const result = runValidator(register({ updated: '2026/06/16' }))

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: updated must use YYYY-MM-DD')
  })

  it('requires fileSizeBytes to be a number or null', () => {
    const result = runValidator(register({ sources: [source({ fileSizeBytes: 'unknown' })] }))

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Asset register validation failed: test-source fileSizeBytes must be a number or null')
  })
})

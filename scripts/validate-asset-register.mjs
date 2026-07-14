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

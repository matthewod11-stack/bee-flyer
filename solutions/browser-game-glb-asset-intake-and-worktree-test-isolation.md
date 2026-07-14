# Browser Game GLB Asset Intake And Worktree Test Isolation

> **Category:** asset-pipeline
> **Created:** 2026-06-16
> **Keywords:** react-three-fiber, glb, gltf, vite, vitest, worktrees, asset-register

## Symptoms

- Visual upgrades needed runtime-ready 3D assets without turning the repo into an untracked art dump.
- Generated or imported GLBs needed stable provenance, license, path, size, and node-name validation before scene code used them.
- During session closeout, running `npm test` from the main worktree also discovered tests inside `.worktrees/bee-flyer-full-yard-visual-pass`, causing false failures from a nested checkout with different files and paths.

## Solution

Use a two-layer asset contract:

- A documentation source register under `docs/assets/` tracks asset id, source URL, author/vendor, license, commercial/redistribution flags, runtime paths, optimization notes, and review status.
- A typed runtime manifest under `src/scene/` tracks only assets that are safe for scene code to load: asset key, runtime path, source id, category, max byte budget, and required root node.

Then validate both:

- `scripts/validate-asset-register.mjs` verifies source-register shape, approved runtime-path confinement under `public/assets`, symlink safety, and non-empty files.
- Scene tests parse committed GLBs, check GLB 2.0 JSON chunks, enforce size budgets, and assert required stable node names.
- Gameplay/rendering code imports from the typed manifest instead of hardcoding public paths.

For local worktrees, exclude nested checkouts from Vitest:

```ts
test: {
  environment: 'jsdom',
  exclude: [...configDefaults.exclude, 'e2e/**', '.worktrees/**'],
  setupFiles: './vitest.setup.ts',
}
```

This keeps `npm test` in the main worktree focused on the current checkout while still allowing isolated feature worktrees under `.worktrees/`.

## Investigation Notes

- The full-yard visual branch passed from inside its own worktree, but main-worktree `npm test` failed because Vitest recursively discovered `.worktrees/bee-flyer-full-yard-visual-pass`.
- The failures were not real regressions in main; they referenced missing main-worktree asset-register files and Playwright tests imported through Vitest.
- Adding `.worktrees/**` to Vitest exclusions aligned test discovery with `.gitignore` and restored a clean main-worktree test run.

## Reuse Checklist

- Add or update an asset source-register entry before runtime use.
- Keep runtime GLBs under `public/assets`.
- Add typed manifest entries for runtime assets.
- Add tests for path coverage, size budget, GLB parseability, and stable root nodes.
- Use scene loader components that read from the manifest.
- Exclude local worktree directories from test discovery when worktrees live under the repo root.

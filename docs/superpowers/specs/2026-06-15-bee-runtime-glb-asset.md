# Bee Runtime GLB Asset

Date: 2026-06-15
Project root: repository root

## Summary

Bee Character V2 moves the player bee onto the runtime GLB path. The shipped asset is `public/assets/bee/player-bee-v2.glb`, generated from `scripts/generate-bee-glb.mjs` and loaded by the React Three Fiber scene. The GLB is based on the approved cute-realistic honeybee direction: fuzzy golden thorax, striped abdomen, dark head and eyes, antennae, six legs, translucent veined wings, and pollen baskets.

The chase camera makes the bee's rear the primary player-facing side. The model should therefore read back-first in normal play: a clean striped abdomen silhouette framed by translucent wings, with legs and pollen baskets offset to the sides instead of stacked over the centerline.

## Runtime Contract

- Asset path: `/assets/bee/player-bee-v2.glb`
- Source script: `scripts/generate-bee-glb.mjs`
- Loader contract: `src/scene/beeAsset.ts`
- Required animation nodes:
  - `Bee_Player_Root`
  - `Bee_LeftWing`
  - `Bee_RightWing`
  - `Bee_LeftPollenBasket`
  - `Bee_RightPollenBasket`
- Required rear-view readability nodes:
  - `Bee_RearReadableAbdomen`
  - `Bee_RearAbdomenStripe_1`
  - `Bee_RearAbdomenStripe_2`
  - `Bee_RearAbdomenStripe_3`
  - `Bee_RearAbdomenStripe_4`
  - `Bee_AbdomenRearCap`

## Pipeline Notes

- The asset is authored procedurally in Three.js for this pass rather than exported from Blender.
- The GLB is the runtime contract; JSX geometry remains only as the loading fallback.
- Materials are shared and texture-free to keep the asset small and web-safe.
- Abdomen bands are authored around the body axis for the chase-camera rear view, not as front-facing decorative hoops.
- Current file size target is under 250 KB.
- Compression is intentionally deferred because the asset is already small and mesh decode complexity is unnecessary for this prototype.

## Regeneration

Run:

```bash
node scripts/generate-bee-glb.mjs
```

Then verify:

```bash
npm run test -- src/scene/beeAsset.test.ts
```

## Next Upgrade

When the look is locked, replace the procedural source script with a Blender-authored source file and export through the same GLB path and node contract. Keep the node names stable so wing animation and pollen basket effects do not need runtime changes.

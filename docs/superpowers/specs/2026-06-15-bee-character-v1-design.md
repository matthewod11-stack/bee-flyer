# Bee Character V1 Design

Date: 2026-06-15
Project root: repository root

## Summary

Bee Character V1 upgrades the always-visible player bee from a simple placeholder into a readable, stylized-realistic honeybee built for the current third-person chase camera. The target is not a final Blender hero asset. It is a lightweight procedural character that improves silhouette, anatomy, animation, and flight feedback now while keeping the React Three Fiber runtime fast and easy to tune.

## Character Target

- Readable honeybee anatomy from the chase camera: abdomen, thorax, head, dark bands, eyes, antennae, legs, translucent wings, and pollen baskets.
- Slightly stylized proportions so the bee remains visible at gameplay distance: larger head/eyes, clear striped abdomen, wide wing silhouette.
- Warm realistic palette: golden abdomen, dark brown/black bands and head, amber fuzz accents, pale blue translucent wings.
- Motion tied to flight state: existing heading, bank, pitch, and vertical motion continue to drive the whole bee pose.
- Wing motion should feel fast and alive without becoming visually noisy. Reduced motion keeps wings posed but not flapping.
- Web-safe implementation: R3F primitives and shared materials for this pass, no GLB dependency, no texture pipeline, no large files.

## Implementation Shape

- Keep gameplay state in `src/game`.
- Keep character rendering in `src/scene`.
- Add pure character helpers for anatomy metadata and animation poses so tests can verify the character contract without mounting WebGL.
- Keep the bee component declarative except for per-frame transforms already needed for flight pose and wing motion.

## Acceptance Criteria

- The bee has visible abdomen, thorax, head, stripes, eyes, antennae, legs, wings, and pollen baskets.
- Wing animation runs in normal motion and becomes static with reduced motion.
- Whole-bee yaw, pitch, and bank still follow flight heading, speed, vertical velocity, and turn rate.
- The character is visibly improved in the running browser game from the third-person camera.
- `npm run test`, `npm run lint`, `npm run test:e2e`, and `npm run build` pass.

# Bee Flyer Full Yard Visual Pass Design

Date: 2026-06-16
Project root: repository root

## Summary

Bee Flyer already has the core free-roam backyard prototype: third-person bee flight, pollen collection, flower delivery, scoring, HUD, menus, controller setup, and a runtime bee GLB path. The next pass should make the current level look materially better without changing how it plays.

This is a visual upgrade, not a progression redesign. The player should still roam the open backyard, collect pollen, deliver to flowers, and score in the same way. The difference is that the yard should start reading as a photo-backed macro Bay Area backyard rather than a systems prototype. Flowers, plants, props, materials, and lighting should carry more of the game fantasy while preserving the existing simulation, input, and UI boundaries.

The asset strategy is marketplace-ready but free-first. This pass may import third-party asset packs, starting with free or permissive assets when possible, but every imported asset must go through a source, license, optimization, and runtime validation gate. Paid packs can be evaluated later with the same process.

## Goals

- Preserve the current free-roam level structure and pollen loop.
- Improve the full visible yard: flowers, garden beds, shrubs, potted plants, planters, pool, patio, deck/pergola, furniture, fence/shed landmarks, and lighting.
- Keep the visual direction grounded in the user's photo-backed backyard, with richer pollinator-habitat detail around flowers and garden beds.
- Establish a reusable third-party 3D asset intake process for Bee Flyer and future games.
- Use GLB or glTF 2.0 as the runtime asset format for imported 3D content.
- Add enough asset validation that future art imports are traceable, licensed, optimized, and safe to ship.
- Keep existing gameplay rules, controller behavior, scoring, menus, and HUD behavior functionally unchanged.
- Verify the pass with automated checks plus screenshot/browser review because visual quality cannot be proven by DOM tests alone.

## Non-Goals

- No new run objective such as "bloom the yard."
- No flower growth progression or new reward economy.
- No hive, trophy case, field guide, bee facts, plant facts, or discovery layer.
- No new flower species mechanics or pollen-type system.
- No physics-engine migration or collision-system redesign.
- No full art bible.
- No requirement that all assets come from Blender in this pass.
- No broad React, R3F, simulation, input, or UI architecture reset.

## Visual Direction

The target is a photo-backed macro backyard with selective pollinator richness.

The base world should read as a recognizable backyard:

- Turquoise pool water with more believable material response.
- Warm brick or paver patio surfaces.
- Dark wood deck and pergola elements.
- Potted plants, planters, shrubs, and garden beds.
- Patio furniture and small backyard props for scale.
- Fence, shed, and perimeter landmarks.
- Warm daylight, dappled shade, and restrained atmospheric depth.

The richest visual detail should concentrate near the bee's actual play loop:

- Flowers should become the highest-priority upgrade.
- Garden beds, shrubs, planters, and potted plants should feel denser and more alive than the current blockout.
- Pollen and flower readability should remain clear from the third-person chase camera.
- Materials should stay grounded and natural, not neon, fantasy, or toy-like.

The visual style should remain slightly stylized for readability. A fully photorealistic yard is not required, and assets from different packs should be normalized so the scene feels coherent.

## Gameplay Scope

This pass is visual-only.

The following behavior should stay functionally unchanged:

- Bee movement and chase camera rules.
- Pollen pickup radius and capacity.
- Flower delivery radius, delivery timing, and scoring.
- Flower completion rules.
- Collision spill behavior.
- Start, pause, options, controller setup, reset, and menu command behavior.
- HUD information hierarchy and pollen-sense behavior.

Visual feedback can become clearer as long as it does not change rules. For example, a flower target may have a better model, a clearer material, or a more readable completion state, but this pass should not add new bloom stages, new objective text, or new scoring logic.

## Asset Strategy

The project should use a marketplace-ready asset pipeline, executed free-first.

For this pass:

- Start with free or permissive third-party assets where they are strong enough.
- Allow paid assets later through the same intake process.
- Prefer imported assets for large visual gains: flowers, plants, shrubs, pots, patio props, and garden dressing.
- Keep procedural GLBs as fallbacks for assets that fail license, style, quality, size, or performance checks.
- Do not commit raw marketplace source bundles unless the source register explicitly allows redistribution and the implementation plan defines a repo-size budget for them.
- Commit optimized runtime assets and provenance records needed to understand where they came from.

Every third-party asset should have an entry in an asset source register before it is used in runtime code.

## Asset Source Register

Create or update a project-owned asset source register for imported visual assets. The register should live in documentation, not in code comments, and should be easy to reuse for future games.

Each asset entry should track:

- Stable asset id.
- Asset name.
- Source URL.
- Author, vendor, or marketplace.
- License name and license URL.
- Whether commercial use is allowed.
- Attribution requirement.
- Redistribution or source-file restrictions.
- Original download format.
- Runtime format.
- Runtime path in `public/assets`.
- Optimization steps performed.
- File size after optimization.
- Style-fit notes.
- Any required attribution text.
- Review status: approved, rejected, or needs follow-up.

Assets without clear license terms should be rejected or held outside the runtime build until clarified.

## Runtime Asset Contract

Runtime assets should be predictable and browser-safe:

- Prefer GLB for committed runtime assets.
- Use glTF 2.0 only when external files are genuinely useful.
- Normalize scale so props fit the existing yard units.
- Normalize orientation and pivots so placement code does not compensate for broken exports.
- Use stable, meaningful node names when runtime code depends on hierarchy.
- Reuse materials where possible.
- Keep texture resolution proportional to actual screen size.
- Keep individual asset sizes modest and define specific exceptions in the implementation plan.
- Run an optimization step for every imported runtime GLB/glTF asset. Prefer glTF Transform for pruning, deduplication, simplification, and packaging; document any exception in the source register.

The implementation plan should define concrete size ceilings after asset candidates are known. A small flower or prop should not carry the same budget as a large environment asset.

## Yard Upgrade Surfaces

The pass should touch the whole current yard, but priorities should be explicit.

Priority 1: flowers and pollen-adjacent plants.

- Replace simple flower target visuals with stronger species-inspired flower clusters.
- Keep flower target readability high from the chase camera.
- Preserve current tier and species naming unless a visual change requires a clearer label.
- Keep completed flowers visually distinguishable without adding growth progression.

Priority 2: garden beds, shrubs, planters, and potted plants.

- Add denser plant silhouettes around current pollen and flower locations.
- Use plant assets to make the free-roam yard feel inhabited rather than empty.
- Avoid clutter that blocks camera sightlines or confuses collision expectations.

Priority 3: backyard structure and landmarks.

- Improve pool, patio, deck/pergola, fence/shed, and furniture materials or props enough that screenshots read as a backyard.
- Preserve the current level layout, route openness, and collision expectations.
- Keep landmarks spatially useful for free-roam orientation.

Priority 4: lighting, atmosphere, and materials.

- Tune light, shadows, background, and material response to support the macro backyard fantasy.
- Avoid heavy post-processing that risks performance or makes pollen and flowers harder to read.
- Respect reduced-motion preferences for nonessential animated visual effects.

## Architecture

Keep the existing project boundaries intact:

- `src/game/` remains the source of truth for simulation, scoring, collisions, pollen, and flowers.
- `src/input/` remains the physical-input-to-action layer.
- `src/scene/` owns R3F scene composition, asset loading, yard visuals, materials, lighting, and placement.
- `src/ui/` owns HUD, menus, controller setup, and options.
- `public/assets/` holds optimized runtime assets.
- Documentation holds asset provenance and license information.
- Scripts may generate procedural fallback GLBs or normalize asset metadata where useful.

Runtime scene code may read existing level metadata to place visual assets, but it should not introduce gameplay rules into rendering components.

## Testing And Verification

Automated checks:

- `npm run test` must pass.
- `npm run lint` must pass.
- `npm run test:e2e` must pass.
- `npm run build` must pass.
- Asset source register tests should verify that every runtime imported asset added by this pass has a provenance record.
- Asset validation tests should verify that every runtime GLB/glTF asset added by this pass exists, stays under its defined size ceiling, and is parseable as GLB/glTF.

Browser and visual checks:

- Use the browser to inspect the start screen and active gameplay scene.
- Capture screenshots of gameplay from representative positions around the yard.
- Verify flowers, pollen, pool, patio, deck/pergola, shrubs, potted plants, fence/shed, and furniture are visually distinguishable.
- Verify the HUD does not obscure the improved playfield.
- Check at least one desktop viewport and one narrower viewport.
- Confirm the chase camera still reads routes, obstacles, flowers, and pollen after the visual upgrade.

Manual playtest checks:

- Fly freely through the yard without feeling visually boxed into one corridor.
- Collect pollen and deliver to at least two flowers.
- Confirm collision proxies still match visual expectations well enough for this prototype.
- Confirm the visual improvements do not make pollen or flower delivery harder to understand.

## Acceptance Criteria

- The current free-roam level remains functionally unchanged.
- The yard looks materially better across the full visible play space, not only one corridor.
- Flowers and garden areas are the clearest visual upgrade.
- The scene reads as a photo-backed macro backyard with pollinator-rich plant detail.
- Imported third-party assets have documented source, license, allowed-use, runtime path, and optimization notes.
- Runtime assets are GLB/glTF, optimized enough for the browser, and validated by tests or documented checks.
- Procedural fallbacks exist or remain available for any asset category that fails intake.
- Existing gameplay, controller, HUD, menu, scoring, and delivery behavior still pass automated tests.
- Screenshot review confirms the game no longer reads as a generic blockout or systems prototype.

## Future Direction

After this visual pass, the project can decide whether to deepen gameplay or keep building the art pipeline.

Likely next steps:

- A broader lay-of-the-land review of free and paid asset marketplaces for flowers, garden props, insects, backyard environments, and stylized-realistic nature assets.
- Flower growth and bloom rewards as a separate gameplay pass.
- A hive home base and trophy case once delivery rewards matter more.
- A Blender-authored hero asset pipeline for assets that need stronger art direction than marketplace packs or procedural GLBs can provide.
- A reusable asset-intake template for other game projects.

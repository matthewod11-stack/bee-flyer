# Bee Flyer Design Spec

Date: 2026-06-13
Project root: repository root

## Summary

Bee Flyer is a controller-first browser game where the player is a bee flying through a realistic macro-scale Bay Area backyard. The first major target is not the hive tutorial. The first target is the open backyard loop: fly freely, find pollen, collect it, hover near flowers to deliver it, score points, and repeat.

The game should feel visually grounded in the user's backyard reference photos: turquoise pool water, warm brick patio, dark wood deck and pergola, shaded shrubs, potted plants, fence lattice, tree canopy, garden shed, and dappled sunlight. Game readability comes from restrained glow, subtle pollen particles, and flower cues inspired by pollinator visual signals, not from heavy arcade UI.

Build order is:

1. Systems foundation.
2. Visual and movement foundation.
3. Playable vertical slice.

The goal is to do the foundations correctly without building a generic engine. Every system exists to support bee flight, pollen, flowers, obstacles, HUD, and controller play.

## Reference Material

Private backyard photos were used as visual stimulus. They are intentionally
not included in this repository.

Ecology and platform references:

- CNPS Bay Area habitat plants: https://www.cnps.org/gardening/bay-area-plants-habitat-5248
- UC ANR pollinator gardening: https://ucanr.edu/site/mgfresno/gardening-pollinators
- UC Marin pollinator plants: https://ucanr.edu/site/uc-marin-master-gardeners/plants-pollinators
- USDA Forest Service visual cues: https://www.fs.usda.gov/wildflowers/pollinators/Plant_Strategies/visualcues.shtml
- React Three Fiber Canvas docs: https://r3f.docs.pmnd.rs/api/canvas
- Rapier docs: https://rapier.rs/docs/
- MDN Gamepad API: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API
- 8BitDo SN30 Pro manual: https://support.8bitdo.com/Manual/sn30-pro/

## Architecture

Use a TypeScript, React, Vite, React Three Fiber stack.

The 3D playfield lives in one dedicated React Three Fiber `Canvas` scene root. HUD, pause menu, controller setup, options, and debug panels stay in DOM React components. The canvas handles spatial rendering. DOM handles text-heavy and accessibility-sensitive UI.

Simulation state is separate from rendering. The bee's position, velocity, carried pollen, flower states, score, collision events, delivery progress, and level state live in gameplay modules. R3F components read from that state and render the bee, yard, pickups, flowers, collision proxies, effects, and camera. High-frequency flight updates must not force broad React re-renders.

Proposed source boundaries:

- `src/game/`: simulation state, entities, scoring, delivery, collision events, level state.
- `src/input/`: action mapper, keyboard input, Gamepad API polling, controller setup state.
- `src/scene/`: R3F canvas root, camera rig, bee renderer, yard renderer, lighting, effects, debug visualization.
- `src/ui/`: HUD, pollen-sense heat map, start screen, pause menu, controller setup, options.
- `src/assets/`: asset manifest and later GLB, texture, audio, and FX organization.

First pass can use procedural/proxy geometry, but asset access should still go through manifest keys instead of ad hoc filenames.

## Gameplay Loop

Core loop:

1. Fly through the backyard.
2. Locate pollen clusters.
3. Collect pollen.
4. Choose a flower target.
5. Hover near the flower to deliver.
6. Score points.
7. Repeat.

The first level is a bounded backyard arena based on the photos. The player can roam, but the pool edge acts as the first readable landmark loop. The game should feel like free flight, not a fixed runner course.

Pollen appears as small glowing particles or clusters near plant beds, shrubs, and potted flowers. Carry capacity starts at `5`, so trips matter.

Flowers use simple mechanical tiers with realistic species dressing:

- Tier 1: needs `1` pollen, lower score, common or smaller flowers.
- Tier 2: needs `2` pollen, medium score.
- Tier 3: needs `3` pollen, higher score, larger or more visually distinct clusters.

Candidate Bay Area / Northern California garden species and inspiration include California poppy, manzanita, ceanothus, sage, buckwheat, native oaks, yarrow, lupine, goldenrod, and other habitat-garden plants. First implementation can use simplified flower representations as long as the naming and color language are plausible.

Delivery is hover-to-deliver. When the bee enters a flower's delivery radius and holds position briefly, a progress ring fills and pollen transfers. There is no landing system in the first pass.

Collisions are forgiving but meaningful. Hitting obstacles causes a soft bump, brief body/camera wobble, and a small carried-pollen spill. There is no health bar for the first pass.

Scoring stays simple:

- Award points on successful delivery.
- Higher-tier flowers award more points.
- Streaks, timed bonuses, and special pollen colors are out of scope for the first pass.

## Controls And Input

This game is controller-first. The 8BitDo SN30 Pro Wireless Bluetooth Controller is the target first-play experience. Keyboard controls exist for development, testing, and fallback.

All controls map to abstract actions, not hardcoded physical buttons:

- `move`: camera-relative horizontal movement.
- `ascend`: rise.
- `descend`: lower altitude.
- `pause`: pause or resume.
- `confirm`: select menu item.
- `back`: menu back/cancel.
- `reset`: development/debug reset.

Initial controller mapping:

- Left stick: camera-relative movement.
- Right trigger: ascend.
- Left trigger: descend.
- Start/Plus: pause.
- A/B style face buttons: confirm/back.

If the SN30 Pro exposes different trigger/button behavior in the browser, remapping happens through the controller setup screen without changing gameplay actions.

Initial keyboard mapping:

- `WASD`: camera-relative movement.
- `Space`: ascend.
- `Shift` or `Ctrl`: descend.
- `Esc`: pause.
- `R`: development/debug reset.

The first pass must include a controller setup/check screen showing:

- Whether a gamepad is detected.
- Browser-reported gamepad id.
- Browser-reported mapping.
- Live stick and button activity.
- Short 8BitDo pairing guidance or link to the official manual.

Because browser gamepad mapping can vary by controller mode and browser, the setup screen is required before treating SN30 Pro support as complete.

Flight feel target:

- Camera-relative free flight.
- Forgiving hover.
- Soft acceleration and deceleration.
- No harsh stall.
- Collision recovery nudges the bee back into stable flight.

## Visual Direction And World Design

The target look is a realistic macro backyard, not a fantasy garden and not a neon arcade space.

Visual anchors from the photos:

- Turquoise pool water.
- Warm red brick patio.
- Dark wood deck, pergola, rails, and fence.
- Shaded shrubs and dense foliage.
- Potted plants and flower clusters.
- Patio furniture, umbrella, grill, and railings.
- Garden shed and fence line as landmarks.
- Tree canopy and dappled sunlight.

World structure:

- Bounded backyard arena.
- Pool edge as the clearest navigation landmark.
- Pergola beams, patio furniture, deck rails, umbrella, grill, shrubs, and potted plants as obstacles.
- Plant beds and pots as pollen pickup zones.
- Flower delivery targets around yard perimeter, patio edges, and deck/pot clusters.

Style rules:

- Realistic proportions and material colors.
- Slightly softened geometry for browser performance.
- Strong sunlight and shade contrast, but not so dark that flight visibility suffers.
- Pollen, flower readiness, and delivery progress may glow subtly.
- Flower cue language can borrow from nectar-guide patterns.
- Avoid heavy arcade markers unless a mechanic cannot read without them.

Visual foundation must be treated as a blocking milestone before final movement and physics tuning. Proxy assets are acceptable only if they preserve final scale, route width, obstacle spacing, flower placement, and camera sightlines closely enough that tuning will transfer.

## HUD, Menus, And Feedback

HUD direction: minimal HUD plus small pollen-sense heat map.

Persistent HUD:

- Small carried pollen chip.
- Small score chip.
- Small bottom-right pollen-sense heat map for nearby flower targets and possibly pollen clusters.
- No full-width top bar.
- No expanded field guide during normal flight.
- No large mission panel over the playfield.

Contextual feedback:

- "Hover to deliver" appears only near a valid flower.
- Delivery progress appears at or near the flower target.
- Pollen pickup uses particle pull-in and soft audio feedback.
- Collision spill uses a brief wobble, scatter particles, and HUD decrement.
- Completed flowers use a restrained bloom, pollen burst, and score pulse.

Menus:

- Start screen: title, Start, Controller Setup, Options.
- Controller setup is first-class because the game is controller-first.
- Pause menu: Resume, Restart, Controller Setup, Options.
- Options: camera sensitivity, reduced motion, volume, debug HUD toggle.

Input boundaries:

- Gameplay input pauses or is gated while menus are open.
- Menus must be usable with controller and keyboard.
- The UI must clearly show whether a controller is detected.

## Implementation Phases

### Phase 1: Systems Foundation

Deliver a runnable app with clear boundaries.

Scope:

- React/R3F app shell.
- Simulation state and update loop.
- Controller-first Gamepad API input mapper.
- Keyboard fallback.
- R3F scene root.
- Placeholder bee.
- Placeholder bounded yard.
- Basic obstacles and collision events.
- Minimal HUD.
- Controller setup surface.
- Pause shell.
- Debug tools for input state, bee velocity, collision bounds, flower radii, and FPS.

Acceptance criteria:

- Controller and keyboard input can move a placeholder bee in a bounded test yard.
- HUD updates from simulation state.
- Collision events are observable.
- The bee movement loop does not depend on broad React re-renders.
- Controller setup shows live gamepad information when a controller is connected.

### Phase 2: Visual And Movement Foundation

Build the backyard to a credible macro scale before final gameplay tuning.

Scope:

- Backyard blockout from photos: pool, brick, pergola/deck, patio furniture, shrubs, potted plants, shed/fence landmarks.
- Camera-relative free flight.
- Forgiving hover.
- Soft collision bump and recovery.
- First-pass lighting/materials: dappled shade, pool water, brick/deck colors, foliage masses.
- Initial bee form and wing motion.

Acceptance criteria:

- Flying around the yard feels spatially readable.
- Obstacle spacing supports controller-first movement.
- The pool-edge route is readable without forcing a runner path.
- Visual scale is close enough that further flight tuning will transfer.
- Screenshots read as a macro backyard game, not as a generic prototype.

### Phase 3: Playable Vertical Slice

Complete the first gameplay loop.

Scope:

- Pollen clusters.
- Flower delivery targets.
- 1/2/3 tier flower demand.
- Hover-to-deliver progress.
- Score and carried pollen.
- Flower completion.
- Pollen spill on collision.
- Minimal HUD plus bottom-right pollen-sense heat map.
- Start, pause, controller setup, options.

Acceptance criteria:

- From the start screen, the player can use a controller to start the game.
- The player can fly, collect pollen, deliver to multiple flowers, score points, recover from collisions, pause, and restart.
- Keyboard fallback remains usable for development.
- The game remains readable while moving through the yard.

## Testing And Verification

Test command discovery must happen before implementation starts. This repo is currently greenfield, so the test runner will be chosen during scaffolding.

Planned verification:

- Unit-test pure simulation logic where practical.
- Unit-test action mapping where practical.
- Browser-test first load, start screen, pause menu, controller setup, and HUD state.
- Manual keyboard playtest for development.
- Manual 8BitDo SN30 Pro controller playtest as the target acceptance test.
- Screenshot verification at a desktop viewport and at least one smaller viewport.
- Canvas checks after 3D work to verify the scene is nonblank, framed, and interactive.

## Out Of Scope For First Pass

- Hive training level.
- Full open-world neighborhood.
- Landing/perching system.
- Health or stamina failure state.
- Dynamic pollen colors or flower-specific pollen types.
- Multiplayer.
- Mobile touch controls.
- Realistic bee biology simulation.
- Production-grade custom GLB asset set.

## Key Risks

- Controller mappings can vary by browser, OS, and 8BitDo mode. Mitigation: action mapper plus controller setup/check screen.
- Visual blockout can drift from final asset scale. Mitigation: treat visual scale as a blocking milestone before final tuning.
- Free flight can become aimless. Mitigation: use the pool edge, landmarks, pollen-sense heat map, and flower cues without forcing a runner path.
- Dense foliage can hurt browser performance and visibility. Mitigation: use clustered proxy foliage, LOD-style simplification, and restrained postprocessing.
- HUD can obscure the playfield. Mitigation: keep persistent HUD small and move details to pause/contextual surfaces.

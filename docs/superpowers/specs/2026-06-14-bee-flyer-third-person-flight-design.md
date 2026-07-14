# Bee Flyer Third-Person Flight Design Spec

Date: 2026-06-14
Project root: repository root

## Summary

This spec defines the next Bee Flyer prototype: true third-person bee flight. The first playable pass proved that the controller loop, backyard setting, pollen pickup, flower delivery, HUD, and browser game foundation work. The next prototype should make flying itself the main reason to keep playing.

The target is not a camera polish pass. It is a movement model change: the bee has a heading, the player pilots that heading with the controller, the camera follows from behind, and vertical movement is controlled explicitly with triggers after the opening hover. Pollen collection and flower delivery stay intact so the new flight feel can be judged inside the actual loop.

Longer-term ideas such as fauna facts, bee facts, flower growth progression, and a hive trophy case are important to the product direction, but they are out of scope for this prototype. This branch should prove the feel of flying before adding retention or learning systems.

## Goals

- Replace world-axis movement with heading-based third-person flight.
- Make controller play feel like piloting a bee, not dragging an avatar across the yard.
- Add a medium chase camera behind the bee's heading.
- Add explicit trigger-based lift, descend, and neutral hover controls.
- Preserve the current pollen collection, flower delivery, score, HUD, menus, and controller setup.
- Keep the simulation/render/input boundaries already established in the first pass.
- Add focused tests for heading, thrust, hover, lift, descend, and controller mapping.
- Run a controller playtest in the browser before considering the prototype complete.

## Non-Goals

- No right-stick free camera.
- No hive trophy case.
- No field guide, bee facts, flower facts, or learning progression UI.
- No new yard regions, new flower species, or new pollen economy.
- No asset pipeline expansion beyond what the camera and flight feel require.
- No physics-engine migration.
- No full flight-sim controls, stamina system, health bar, or fail state.

## Player Feel

The player should feel like they are flying through the yard from behind the bee. The bee should be responsive enough to thread around patio furniture, pool edges, deck rails, pergola posts, shrubs, and flowers, but the motion should still have some airborne softness.

The intended feel is responsive arcade banking with a little natural drift:

- Turns are quick enough to be fun immediately on controller.
- The bee rolls into turns and eases out instead of snapping flat.
- Momentum exists, but it should not make pollen pickup or flower delivery frustrating.
- Neutral stick lets the bee slow toward a hover; there is no meaningful always-forward glide.
- Altitude is stable on neutral vertical input, so the player can release both triggers to hover.

The prototype succeeds if a player can pick up the controller and, within 30 seconds, point the bee, turn, bank, ascend, descend, skim around the yard, recover from obstacles, and approach a flower with intent.

## Control Model

Bee Flyer remains controller-first. Keyboard remains the development and fallback path.

Controller mapping:

- Left stick up: forward thrust.
- Left stick down: braking and limited reverse drift.
- Left stick left/right: yaw turn.
- Right trigger: lift effort.
- No trigger: hover after first flight input.
- Left trigger: descend or dive.
- Start/Plus: pause.
- Face button confirm/back behavior remains unchanged in menus.

Keyboard fallback:

- `W`: forward thrust.
- `S`: brake and limited reverse drift.
- `A` / `D`: yaw turn.
- `Space`: lift effort.
- `Shift` or the existing descend key path: accelerated descend.
- `Esc`: pause.
- `R`: debug reset.

The SN30 Pro trigger mapping may appear as digital buttons or analog axes depending on browser and controller mode. The implementation should preserve the current action abstraction and make lift/descend work with button-style trigger input first. If analog values are available later, they can refine lift strength without changing the action contract.

## Vertical Flight

The level starts with assisted hover until the player gives the first meaningful flight input. This prevents the bee from dropping while the player orients to the scene.

After first input:

- No lift or descend input holds hover.
- Right trigger applies lift effort.
- Left trigger applies downward velocity.
- Releasing both triggers should stabilize altitude quickly enough that collecting pollen and delivering to flowers remains approachable.

The first implementation can keep `ascend` and `descend` as boolean actions. The simulation should own the interpretation:

- `ascend`: lift effort.
- `descend`: descend.
- neither: hover if the bee has left assisted hover.

If analog trigger values are introduced later, the same simulation concept can become a scalar lift effort.

## Heading And Thrust

The bee needs explicit heading state in the serializable simulation. The current velocity-only facing is not enough, because third-person flight needs a stable direction even while slowing, hovering, or braking.

Add bee heading to simulation state as a yaw angle in radians:

- Yaw changes from left stick horizontal input.
- Forward thrust uses the yaw direction.
- Braking/reverse drift uses the opposite yaw direction with lower strength than forward thrust.
- Horizontal velocity still uses acceleration and drag so movement is smooth.
- Collisions can keep the current soft bounce pattern, but should not permanently scramble heading.

The bee visual should read from heading for body orientation. Velocity can still influence pitch, banking intensity, and small motion details.

## Camera Model

Use a medium chase camera:

- Positioned behind the bee based on heading, not a fixed world offset.
- Slightly above the bee, but lower than the current yard-survey perspective.
- Looking slightly ahead of the bee rather than directly at the bee center.
- Smoothed with camera lag so the camera feels organic without losing control clarity.
- Stable while the bee slows or hovers because it follows heading, not only velocity.

The camera must preserve enough context to read pollen, flowers, pool water, patio furniture, and obstacles. It should not become a tight over-the-shoulder view that hides approach routes.

Initial tuning range:

- Behind distance: medium, 4 to 7 world units.
- Vertical offset: enough to see the bee and the target lane, 1.5 to 2.5 world units.
- Look-ahead: short to medium, based on heading and speed.
- Field of view can stay near the current range unless playtest shows speed or depth problems.

## Rendering And Animation

The bee renderer should use the new heading state for body yaw. Flight animation can stay procedural for this prototype.

Add visual response to the flight model:

- Bank/roll into turns based on yaw input or yaw velocity.
- Pitch slightly down when accelerating forward.
- Pitch slightly up or level during lift.
- Optional small body bob should remain subtle and should respect reduced-motion mode.

The camera change may expose visual roughness in the placeholder bee and yard. Only fix visual issues that block camera readability or flight feel. Do not expand into a general art pass.

## Gameplay Loop Preservation

The current pollen and flower loop remains the test bed:

1. Start game.
2. Fly from behind the bee.
3. Collect pollen.
4. Approach flowers.
5. Manage altitude and hover/delivery.
6. Score and continue.

Delivery should remain possible without a landing system. If hover delivery feels too static or too hard, tune lift, descend, delivery radius, or delivery timing rather than reverting to world-axis movement.

## Architecture

Keep the existing project boundaries:

- `src/game/`: serializable flight state, heading, thrust, vertical behavior, collision response, scoring, delivery.
- `src/input/`: physical keyboard/gamepad mapping into actions.
- `src/scene/`: R3F bee render, camera rig, banking/pitch presentation, scene visuals.
- `src/ui/`: unchanged HUD, menu, options, controller setup surfaces unless copy needs to describe new controls.

The renderer should not own gameplay heading. The camera can keep private smoothing refs, but the authoritative bee heading belongs in simulation state.

## Testing And Verification

Unit tests:

- Initial state starts in assisted hover.
- First meaningful flight input exits assisted hover.
- Left/right input changes heading.
- Forward input accelerates along heading.
- Backward input brakes or creates limited reverse drift.
- No vertical input after first flight input holds hover.
- Right trigger lift climbs.
- Left trigger descend applies downward motion.
- Collisions preserve stable playable heading behavior.

Input tests:

- Controller right trigger still maps to `ascend`.
- Controller left trigger still maps to `descend`.
- Keyboard fallback maps forward, turn, lift, descend, pause, and reset.
- Command edge behavior for pause/confirm/back remains intact.

Browser/playtest verification:

- Existing Playwright smoke tests still pass.
- Add or update one browser smoke path that starts gameplay and confirms the canvas/HUD still loads.
- Use the in-app browser for visual review after implementation.
- Manually play with the SN30 Pro controller and tune constants from real feel, not only from automated tests.

## Acceptance Criteria

- The game runs on `main` stack with no architecture reset.
- The bee is controlled by heading-based third-person flight.
- Camera follows behind the bee heading in a medium chase view.
- Neutral vertical input holds hover after first flight input.
- Right trigger lifts; left trigger descends.
- Neutral left stick slows toward hover; there is no meaningful always-forward movement.
- Bee visual banks into turns and remains readable from the chase camera.
- Pollen pickup and flower delivery remain playable.
- Controller and keyboard fallback both work.
- Typecheck, unit tests, browser smoke tests, and production build pass.

## Future Direction

If this prototype feels good, the next product layers can build on it:

- Flower growth as the reward for successful delivery.
- A hive home base that acts as a trophy case for completed flowers, discovered species, and best runs.
- Optional bee facts and Bay Area plant/fauna facts surfaced through discoveries instead of interrupting flight.
- More realistic yard assets and species dressing once camera distance and flight routes stabilize.
- Better pollen-sense behavior tied to flight perspective and discovery progression.

Those systems should wait until the flight model is fun enough to justify repeat play.

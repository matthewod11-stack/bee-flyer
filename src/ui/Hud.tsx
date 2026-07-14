import type { FlowerTarget, GameState } from '../game/types'

type HudProps = {
  state: GameState
}

function flowerDistanceScore(state: GameState, flower: FlowerTarget): number {
  const dx = flower.position.x - state.bee.position.x
  const dz = flower.position.z - state.bee.position.z

  return dx * dx + dz * dz
}

function flowerPosition(value: number, min: number, max: number): string {
  const normalized = (value - min) / (max - min)

  return `${Math.min(92, Math.max(8, normalized * 100))}%`
}

export function Hud({ state }: HudProps) {
  const activeFlower = state.level.flowers.find((flower) => flower.deliveryProgress > 0)
  const nearbyFlowers = state.level.flowers
    .filter((flower) => !flower.completed)
    .slice()
    .sort((a, b) => flowerDistanceScore(state, a) - flowerDistanceScore(state, b))

  return (
    <section className="hud" aria-label="Game HUD">
      <div className="hud-chip hud-pollen">Pollen {state.bee.carriedPollen}/{state.bee.capacity}</div>
      <div className="hud-chip hud-score">Score {state.score}</div>

      <div className="pollen-sense" aria-label="Pollen sense heat map">
        {nearbyFlowers.map((flower) => (
          <span
            key={flower.id}
            role="img"
            aria-label={`${flower.species} signal`}
            className={`sense-dot sense-tier-${flower.tier}`}
            style={{
              left: flowerPosition(flower.position.x, state.level.bounds.min.x, state.level.bounds.max.x),
              top: flowerPosition(flower.position.z, state.level.bounds.min.z, state.level.bounds.max.z),
            }}
            title={flower.species}
          />
        ))}
      </div>

      {activeFlower ? (
        <div className="delivery-prompt">
          Delivering to {activeFlower.species} {Math.round(activeFlower.deliveryProgress * 100)}%
        </div>
      ) : null}
    </section>
  )
}

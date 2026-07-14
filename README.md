# Bee Flyer

Bee Flyer is a controller-first 3D browser game prototype about exploring a
Bay Area backyard as a bee. Fly through the yard, collect pollen, hover near
flowers to deliver it, and complete pollination targets.

The project is built with TypeScript, React, Vite, React Three Fiber, and
Three.js. It is an active work in progress.

## Run locally

Requirements:

- Node.js 22.12 or newer
- npm 10.5.1 or newer

```bash
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>.

## Controls

- Left stick or `WASD`: fly horizontally
- Right trigger or `Space`: ascend
- Left trigger or `Shift`/`Ctrl`: descend
- Start/Plus or `Esc`: pause
- `R`: reset during development

Controller mappings can vary by browser and controller mode, so the game
includes a controller setup screen with live input feedback.

## Verify

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
npm run assets:validate
```

See [PROGRESS.md](PROGRESS.md) for the latest project status and
[docs/superpowers/specs](docs/superpowers/specs) for the design history.

## License

No license has been selected yet.

# Halcyon Survey — best-space-exploration-game-20261204-1200

![Halcyon Survey](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)
![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/xnightgarap-95jp/best-space-exploration-game-20261204-1200-v2/rank.svg)
![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/xnightgarap-95jp/best-space-exploration-game-20261204-1200-v2/reward.svg)

Entry for the [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty, built for [@zeee-fc-airdrop](https://make.fun).

## The game

You fly the survey ship **ISV Lumen** through the **Halcyon Reach** system with
300 seconds on the mission clock. Eight targets are worth reaching: the banded
gas giant Aurelia, volcanic Emberfall, ice world Tideglass, cratered moon
Cinder, ringed Halcyon Ring, the Anselm Derelict, the Kite Comet, and home —
Harborlight Station, the only place fuel refills.

- **Scan (Q)** — a pulse ring reveals the nearest unscanned target's hidden
  resource and value. Scanning the Anselm Derelict uncovers a sealed cache and
  a real choice: spend 40 credits on a bigger fuel tank (+50 max fuel) or a
  long-range scanner (+160 scan range).
- **Survey (E)** — fly close to a scanned target to bank its credits.
  Surveying Kite Comet uncovers a hidden +25 credit cache.
- **Refuel (R)** — dock at Harborlight Station; fuel refills nowhere else.
- **Route decisions** — fuel and the clock force every leg to count, and the
  Shatter Belt strips hull while you cross it.
- **Click the map** to plot a course the ship steers toward on its own;
  **WASD / arrows** thrust, **P** pauses.

The HUD shows fuel, hull, mission clock, credits, surveyed count and the nav
target with its distance; the survey log timestamps every scan, survey,
refuel, warning and discovery.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no network requests, no build step, no dependencies.

## Layout

| File | Job |
| --- | --- |
| `main.ts` | Hand-in program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `game/index.html` | The page: a 1280×720 canvas that loads the game |
| `game/src/main.js` | Boot and the fixed-step game loop |
| `game/src/config.js` | Tuning numbers, palette and layout |
| `game/src/state.js` | One game's mutable state and the mission clock |
| `game/src/ship.js` | Thrust, drift, trail and the ship's silhouette |
| `game/src/planets.js` | The eight targets and how each one is drawn |
| `game/src/scan.js` | Scan pulse, revealed resources, the cache upgrade choice |
| `game/src/survey.js` | Surveying targets and refuelling at the station |
| `game/src/log.js` | The timestamped survey log |
| `game/src/hud.js` | HUD bar, log panel, discovery banner, debrief panel |
| `game/src/render.js` | Starfield, belt, targets, ship and screens, painted per frame |
| `game/src/input.js` | Keyboard and mouse input |
| `game/src/audio.js` | Synthesised WebAudio bleeps (no sound files) |
| `game/src/shots.js` | Staged screenshot scenes played by the real rules |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

## Screenshots

Real renders of the game's own code (`?shot=cover|survey|refuel|end&seed=7`):

1. `1-cover.jpg` — live gameplay mid-flight: thrust trail, scan ring, planets, HUD and log
2. `2-survey.jpg` — a survey landing, discovery banner with credits banked
3. `3-refuel.jpg` — refuel at Harborlight Station
4. `4-end.jpg` — mission debrief with totals

## License

MIT — see [LICENSE](LICENSE).

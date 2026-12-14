# Mimi's Morning Catch

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/banakaba619-pecut/mimis-morning-catch/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/banakaba619-pecut/mimis-morning-catch/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Mimi the orange tabby fishes at dawn to stock her market stall before the bell.
A bright Indonesian morning-market fishing game: 1 cat, 24 species + 1 boss
(Raja Gurame), 4 spots, 4 times of day, 3 weathers, 12 gear pieces, 3 vendor
orders, stock goal 12 fish — and a sambal meter (10 Heat = 20s FEEDING FRENZY,
bites x2, rare species x3).

## How to play

- **Cast** — hold SPACE to charge, release in the green for a perfect cast (+2 Heat).
- **Read** — shadow size tells fish size; nibble dots tell the rhythm. BITE! = press SPACE fast.
- **Fight** — hold SPACE to reel inside the green tension sweet zone; release when the
  fish runs and the line turns red. Too much tension snaps, too slack shakes free.
- **Plan** — keys 1–4 change spot (Market Pond, Old Dock, River Bend, Mangrove Edge).
  Forecast chips show the real bite table for spot × time × weather, and the NEXT
  strip previews the next time slot's rare% at your spot (rare now → rare next).
  The objective banner tracks live stock (x/12) and the top bar shows your combo
  multiplier (perfect hooks build it, +0.25 each).
- **Sambal Meter** — perfect casts, hooks and green reels build Heat. At 10 Heat:
  FEEDING FRENZY for 20s — double bites, rare species ×3, the Raja surfaces.
- **Stall** — stock 12 fish, fill 3 vendor orders, chase 900g of day-worth, spend gold
  on gear (B: rod/line/bait/lure), fill the 25-species log book (L).

Keys: SPACE cast/hook/reel · 1–4 spot · B shop · L log · H help · P pause · M mute.
Mouse works too: hold to charge/reel, click spots and shop tiers.
Three difficulties (SANTAI / NORMAL / PASAR PRO), deterministic seed via `?seed=`,
procedural WebAudio, zero network requests.

## Run locally

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier like the grader
```

Source layout: `game/src/species-data.js` (24 species + boss), `world-data.js`
(spots/times/weather/gear), `bite-table.js` (forecast = picker), `fight.js`
(tension/stamina/distance), `game-state.js` (ledger/orders/heat), `scene-art.js`,
`hud.js`, `panels.js`, `audio.js`, `main.js` (loop + input).

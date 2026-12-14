# Mimi's Morning Catch

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/banakaba619-pecut/mimis-morning-catch/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/banakaba619-pecut/mimis-morning-catch/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Mimi the orange tabby fishes at dawn to stock her market stall before the bell.
A bright Indonesian morning-market fishing game: 1 cat, 24 species + 1 boss
(Raja Gurame), 4 spots, 4 times of day, 3 weathers, 12 gear pieces, 3 vendor
quests on the harbour quest board, stock goal 12 fish — and a sambal meter
(10 Heat = 20s FEEDING FRENZY, bites x2, rare species x3, counted per season).
Days run in a 7-day season: each morning's day-worth banks toward a 4500g
season total, then the season rolls over. The derby tracks your heaviest
landed fish each season against a 7.80kg target.

## How to play

- **Cast** — hold SPACE to charge, release in the green for a perfect cast (+2 Heat).
- **Read** — shadow size tells fish size; nibble dots tell the rhythm. BITE! = press SPACE fast.
- **Fight** — hold SPACE to reel inside the green tension sweet zone; release when the
  fish runs and the line turns red. Too much tension snaps, too slack shakes free.
- **Plan** — keys 1–4 change spot (Market Pond, Old Dock, River Bend, Mangrove Edge).
  Forecast chips show the real bite table for spot × time × weather, the NEXT
  strip previews the next time slot's rare% at your spot (rare now → rare next),
  and a big RARE badge shows the exact rare-species % at your active spot.
  The TOMORROW strip forecasts the next day of the season: its opening weather
  (a deterministic forecast that day really starts with) and tomorrow's best
  spot by average rare% over the four time slots. The objective banner tracks
  live stock (x/12); the top bar shows a giant SCORE and your combo
  multiplier (perfect hooks build it, +0.25 each), and directly under it a
  giant SEASON TARGET 4500g progress bar shows live season worth, percent
  and grams to go over a ticked track. The equipped-gear bar above the
  bottom bar chips your real rod / line / bait / lure with tier pips and
  each piece's exact stat. Weather is visible on the water: sunny drifts
  petals over gentle gold ripples, windy streams leaves over racing chop
  arcs, drizzle drops rain rings and streaks. At fight peak Mimi leans hard
  away from the water — feet braced, ears flat, teeth gritted, tail puffed
  stiff behind her, reel crank spinning. Hooked fish leap clear of the
  water with a big splash when they run.
- **Sambal Meter** — perfect casts, hooks and green reels build Heat. At 10 Heat:
  FEEDING FRENZY for 20s — double bites, rare species ×3, the Raja surfaces.
- **Stall** — stock 12 fish, fill 3 vendor quests (big x/y badges on the quest
  board), chase 900g of day-worth, spend gold on gear (B: rod/line/bait/lure),
  fill the 25-species log book (L).
- **Season & derby** — DAY x/7 strip with day pips and live season worth
  (banked days + today); after day 7 a new season starts and the derby resets.
  Land a fish over 7.80kg to win the heaviest-fish derby. The permanent
  FRENZY ×3 RARE chip counts frenzies this season and shows the live countdown.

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

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Cloud-vvvvv/tideledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Cloud-vvvvv/tideledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Tideledger — Read the Water, Land the Legend: 88 Fish, 8 Waters, 28 Baits, 40 Commissions, 4 Modes

![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)

Entry for the make.fun bounty **Make the best fishing game**:
https://make.fun/bounty/best-fishing-game-20261213-1200

A complete desktop-browser fishing game. Cast with aim and power, work the lure
to the depth the fish are holding, read the shadows as they inspect your bait,
hook on the bite ring, then fight the fish on line tension: keep the needle in
the golden band, lean against the surge tell, and land it before the line frays
or the hook slips. Every catch is counted in the Day Log, which shows exactly
what the day was worth.

## Depth

- **88 fish species**, 11 per water, each with rarity, depth band, temperament,
  fight stats, price, pattern and codex note — and a legend in every water
- **8 waters**: Willowmere Pond, Larkspur River, Amber Reservoir, Mangrove
  Estuary, Coral Shallows, Storm Coast, Glacier Fjord, Abyssal Trench
- **28 baits and lures** matched to water and depth; **18 tackle upgrades**
  (6 rods, 6 reels, 6 lines) that change cast, drag and the snap limit
- **40 commissions**, **36 achievements** (press V — every badge states its
  exact condition), a full 88-species codex
- **4 modes**: 12-day Career Season (earn 6,000 coins), 5-minute Tournament
  against 7 rival anglers, Deep Expedition, seeded Daily Zen
- **Deep Expedition**: 8 depth bands (4 m to the 260 m Trench floor) on one
  120-oxygen tank. Deeper bands pay up to x2.4 haul bonus but pressure
  tightens your safe tension limit, and every cast, fight and descent burns
  oxygen. After each keep you choose: descend, fish on, or surface and bank
  the haul. Run out of oxygen underwater and the whole unbanked haul is lost;
  surface with a Trench catch aboard to win
- Weather (calm, breeze, rain, storm, snow, golden hour) and time of day move
  the bite; spots and times matter
- Win states (season champion, tournament winner, expedition complete) and
  lose conditions (night falls, line snaps, hook slips, rivals outscore you,
  oxygen runs dry with the haul still in the hold)
- Hand-drawn canvas art, WebAudio-synthesised sound, keyboard + mouse,
  pause, restart, fullscreen, localStorage save

## Controls

- Mouse aims; hold mouse / SPACE to charge, release to cast
- 1–4 or W sets lure depth; SPACE twitches the lure; R reels in
- BITE: SPACE / click as the ring meets the circle (perfect window pays more)
- Fight: hold SPACE / mouse to reel, release to ease, A/D lean against the tell
- K keep and count the catch, X release for codex credit
- S shop · C codex · M waters · Q commissions · V achievements · H help
- Expedition: D descend · F fish on · U surface & bank · N descend from aim
- P pause · F fullscreen

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (copies `game/` and `screenshots/` to `/output`, writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests (data, bite odds, tension-fight simulations, economy, commissions, saves):

```sh
node test.mjs        # 137,945 assertions, all passing
node playtest.mjs    # headless Chromium: cast -> bite -> fight -> log -> shop,
                     # then an expedition catch, descend, surface and bank
```

Screenshots are real renders of the game (`?shot=cover|shop|deep|win`):
water, line, a legend on the end of it, a counted catch, and the Day Log
showing what the day was worth — all in the cover frame. The shop frame shows
all 28 baits on one wall; the deep frame is a Deep Expedition at the Trench
floor with oxygen low and the haul at risk.

## Layout

- `game/index.html` — page shell
- `game/src/data-fish.js` — the 88 species
- `game/src/data-world.js` — waters, baits, tackle, commissions, modes
- `game/src/engine.js` — pure rules: bite odds, tension fight, economy, saves
- `game/src/render.js` — all canvas art, HUD and panels
- `game/src/main.js` — game state, input, modes, progression
- `game/src/sound.js` — WebAudio synthesis
- `game/src/shots.js` — screenshot scenes staged through real game state
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in

MIT licensed. All art, names and sounds are original.

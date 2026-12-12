# Emberfall Archive

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/GitGPT-jpg/roguelike-deckbuilder-entry-1213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/GitGPT-jpg/roguelike-deckbuilder-entry-1213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a haunted library. You are the night-keeper; the books have
woken hungry. Climb 13 floors of branching rooms, build a deck card by card, read every
living book's intent before it strikes, and seal **The First Book** at the top.

![Mid-battle: hand, energy, enemy intents](screenshots/1-battle.jpg)

## How to play

- **Map:** glowing rooms are reachable — battles, elites, events, shops, hearths (rest or
  upgrade a card), vaults (relics) and the Boss on floor 13. Pick your route; every run differs.
- **Battle:** you draw 5 cards and get **3 Energy** each turn. Cards cost Energy (gold gem,
  top-left). Enemies telegraph their **intent** above their heads — attack damage (×hits),
  block, buff or debuff — so you can decide whether to strike, block, or apply Burn / Weak /
  Vulnerable. Block absorbs damage and resets each turn; Burn ticks at the enemy's turn.
- **Deckbuilding:** after each victory choose 1 of 3 cards (36-card pool: Attacks, Skills,
  Powers across common / uncommon / rare, all upgradeable). Elites and vaults grant one of
  10 relics. Shops sell cards and relics and can burn a card out of your deck.
- **Controls:** click cards (then click a target if asked) or press `1`–`9`; `Space`/`E`
  ends the turn; `D` views your deck; `M` mutes; `Esc` pauses. Three difficulties, seeded
  runs via `?seed=N`, synthesized WebAudio sound, fully offline — no network requests.

## Run it

Serve the `game/` folder with any static server and open it in a desktop browser:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Hand-in program (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`.

## Structure

- `game/index.html` — page shell and all styling (cards, battle, map)
- `game/src/cards.js` — 36-card pool, upgrades, starter deck, 10 relics
- `game/src/enemies.js` — 10 living-book enemies, intent patterns, two-phase Boss
- `game/src/art.js` — inline SVG vector art: card motifs, enemy figures, the night-keeper
- `game/src/audio.js` — synthesized WebAudio sound effects (no audio files)
- `game/src/main.js` — run state machine, map generation, battle engine, rendering,
  deterministic `?shot=start|battle|map|reward|end` screenshot states
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library, unchanged
- `screenshots/` — real renders of the game's own shot states; `shots.json` lists them

MIT licensed (see `LICENSE`).

# makefun-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fariddesu/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fariddesu/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**SUNLOOM GARDEN** is an original cozy gardening game played offline in a desktop browser (HTML5 Canvas, zero external assets or network requests). Plant five distinct spring crops across a 5×4 raised-bed garden, water them with a copper watering can, track soil moisture and spring rain days across a 28-day season calendar, fulfill village orders for bonus coins, and review your complete harvest ledger at season's end.

## Play locally

Serve the static `game/` folder with any HTTP server:

```sh
npx http-server game -p 8080 -c-1
```

Or with the included Node 22 helper:

```sh
node serve.ts
```

Then open `http://localhost:8080` in desktop Chrome.

## Build the make.fun dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Controls

- **Mouse**: Select the Watering Can or any Seed Packet from the bottom dock; click (or drag across) soil beds to plant, water, or harvest ripe sparkling crops. Click `+Buy` on any seed packet to restock, `Deliver` on the Village Order card for bonus coins, `Next Day` to advance the spring calendar, or `Ledger` to open the season summary.
- **Keyboard**: `1` Watering Can, `2`–`6` Seeds (Radish, Carrot, Tomato, Pumpkin, Sunflower), `WASD` / Arrow keys to move bed focus, `Enter` to act on focused bed, `Space` / `E` Next Day, `B` Buy selected seed, `O` Deliver order, `L` Season Ledger, `M` Mute audio, `R` New Spring.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

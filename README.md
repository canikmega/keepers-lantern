# keepers-lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/canikmega/keepers-lantern/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/canikmega/keepers-lantern/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Keeper's Lantern: a complete, original point-and-click adventure for make.fun's `best-point-and-click-game-20261206-2000` bounty. Mara, a lighthouse keeper, must relight the great lantern in her cottage before the ship Merrow reaches the rocks in the storm. The game runs offline in a desktop browser from its own files, played with keyboard and mouse — click to walk, hover to inspect, use inventory objects on hotspots to solve the puzzle chain. All art is drawn in code and all sounds are synthesized; nothing is copied from any commercial game.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json` there. Running it twice writes the same bytes. To play the game directly, serve `game/` with any static server and open `index.html` in a desktop browser.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## License

MIT. See `LICENSE`.

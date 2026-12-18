# ninth-conservatory

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/donglin3800/ninth-conservatory/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/donglin3800/ninth-conservatory/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**The Ninth Conservatory** — a card duel of planted time. Eight glass houses stand dark; in the ninth, five wardens still keep the beds. Every card you play is a seed that needs *time* to bloom: plant in three beds, pay sunlight, read the warden's printed intent, and stagger your plantings so two flowers open on the same turn and the bees pollinate for bonus damage. Between wardens you draft from a 26-card pool (Bloom, Fern, Fungus and Citrus families; seeds, tools and rites), rest to heal, and twice choose a relic — a fourth bed, a bee smoker, deep apron pockets. Spores tick, pollen makes hits land half again as hard, bark absorbs blows, and blight withers your fullest bed, so sometimes the right play is a decoy seed. Three difficulties, a forecast strip that tells you exactly what ending the turn will do, keyboard and mouse, procedural SVG portraits and card plates, synthesised WebAudio plucks and bells. No build step, no network requests.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

Controls: click a card (seeds then ask for a bed), or keys 1–9 to pick a card, A S D F to plant, Enter to end the turn, H for rules, M for sound. `node main.ts` (Node 22.18+) copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes the `dossier.json` hand-in.

---

<sub>Entered on [make.fun](https://make.fun/?ref=frrbny3y&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

# word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/litao54089558/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/litao54089558/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Rhyme Rush — the 90-second rhyming race. An original word game built for [make.fun's "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

A big word appears. Type words that rhyme with it — 30 seconds a round, 3 rounds.
Every word scores its letters × 10 × your combo; chaining words without a miss raises the
combo up to ×5. A real word that does not rhyme, a repeat, or a made-up word breaks the
combo. Stuck? `H` reveals a word for 15 points.

The twist is the race itself: the game is not about finding one hidden word, it is about
how many rhymes you can pour out before the clock runs out, with the combo turning a hot
streak into the whole game. 49 rhyme families, about 600 words, dealt in a fresh order
every game (`?seed=N` fixes the deal).

## Controls

- Type letters, `Enter` to submit a word, `Backspace` to edit
- `H` hint (reveals a word, −15 points, never breaks the combo)
- `Space` / click to start, next round, play again
- `P` / `Esc` pause, `M` mute

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files. Screenshots are staged with
`?shot=start|play|round|end&seed=1` (see `shots.json`).

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot and the one loop
- `game/src/config.js` — tuning numbers and palette
- `game/src/words.js` — the rhyme families and the lookup helpers
- `game/src/state.js` — the rules: rounds, timer, scoring, combo, hints
- `game/src/input.js` — keyboard and pointer input
- `game/src/render.js` — canvas drawing for every screen
- `game/src/shots.js` — the screenshot scenes (an autopilot that plays real rounds)
- `game/src/audio.js` — WebAudio bleeps, no sound files
- `game/src/random.js` — seeded random and shuffle
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`)

## License

MIT — see `LICENSE`.

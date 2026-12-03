# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huang-junye/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huang-junye/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**MORPHLIGHT**: a small, complete word game about one letter in the
light. A golden spotlight lights one letter of a four-letter word; you
may change only that letter, and only into a real word. After every
morph the light jumps to a different letter. Chain ten morphs to win.

![MORPHLIGHT start screen](screenshots/1-start.jpg)

## How it plays

- **The twist:** you do not choose which letter to change — the
  spotlight does, and it moves after every morph, so each word you
  make decides where the light can go next.
- **Goal:** chain **10 morphs** (for example BALL -> CALL -> CELL).
  Rarer letters score more points, and later morphs are worth more.
- **Strikes:** a word outside the game's dictionary costs a strike.
  Three strikes end the chain. Changing the wrong letter only earns a
  warning, never a strike.
- **Lifelines:** 3 spotlight **nudges** (move the light to another
  letter) and 3 **hints** (a legal morph that keeps the chain alive).
- **Controls:** click a letter key, press a letter key, or type a
  whole four-letter word and press Enter.
- **On screen at all times:** score, morph progress, strike marks, the
  lit letter, instant feedback on every move, and your chain so far.

![A morph in progress](screenshots/2-play.jpg)

## How it is built

Plain static files under `game/` — no build step, no network requests,
no libraries. Open `game/index.html` in desktop Chrome, or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

The source is split by job: `word-data.js` holds the game's own
649-word dictionary of common four-letter words, its solver-verified
start words and letter scores; `game-state.js` runs the rules;
`spotlight.js` moves the light and handles nudges and hints;
`render.js` draws the stage; `input.js` reads keyboard and mouse;
`main.js` boots the game and stages the screenshot scenes
(`?shot=start|play|strike|end`). Every start word was checked by a
solver script: each one has a legal ten-morph chain under the
spotlight rule.

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
the kit's `buildDossier` library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards

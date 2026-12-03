// MORPHLIGHT boot: creates a round, wires input to the rules, redraws
// after every move, and builds the screenshot scenes (?shot=start, play,
// strike, end) by playing real moves through the same game logic.
import { createGame, startRound, tryMorph, tryLetter, MORPHS_TO_WIN } from './game-state.js';
import { createRng, legalMorphs, viablePositions, nudgeSpotlight, useHint } from './spotlight.js';
import { isWord } from './word-data.js';
import { buildStage, renderGame } from './render.js';
import { bindInput, focusWordBox } from './input.js';

let state = createGame(Math.random);

function refresh(focus = false) {
  renderGame(state);
  if (focus && state.phase === 'playing') focusWordBox();
}

// Play the legal morph that leaves the most ways onward (for shot scenes).
function playAliveMorph(game) {
  const options = legalMorphs(game);
  if (!options.length) return false;
  let best = options[0];
  let bestScore = -1;
  for (const option of options) {
    const used = new Set(game.usedWords); used.add(option);
    const onward = viablePositions(option, game.litPos, used).length;
    if (onward > bestScore) { bestScore = onward; best = option; }
  }
  tryMorph(game, best);
  return true;
}

// Try a letter that makes a non-word, to show a strike in a shot scene.
function playStrike(game) {
  for (const letter of 'qzxjkv') {
    const candidate = game.word.slice(0, game.litPos) + letter + game.word.slice(game.litPos + 1);
    if (!isWord(candidate)) { tryLetter(game, letter); return; }
  }
}

function buildShotScene(shot, seed) {
  let game = createGame(createRng(seed));
  if (shot === 'start') return game;
  startRound(game);
  if (shot === 'play') {
    playAliveMorph(game); playAliveMorph(game); playAliveMorph(game);
    return game;
  }
  if (shot === 'strike') {
    playAliveMorph(game); playAliveMorph(game);
    playStrike(game);
    useHint(game, MORPHS_TO_WIN);
    return game;
  }
  if (shot === 'end') {
    for (let attempt = 0; attempt < 60; attempt++) {
      game = createGame(createRng(seed + attempt));
      startRound(game);
      for (let i = 0; i < 14 && game.phase === 'playing'; i++) playAliveMorph(game);
      if (game.phase === 'won') return game;
    }
    return game;
  }
  return game;
}

function newRound(startNow) {
  state = createGame(Math.random);
  if (startNow) startRound(state);
  refresh(startNow);
}

buildStage();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  state = buildShotScene(shot, Number(params.get('seed') || 7));
  refresh(false);
} else {
  refresh(false);
}

bindInput({
  onLetter(letter) { if (state.phase === 'playing') { tryLetter(state, letter); refresh(true); } },
  onWord(word) { if (state.phase === 'playing') { tryMorph(state, word); refresh(true); } },
  onNudge() { nudgeSpotlight(state); refresh(true); },
  onHint() { useHint(state, MORPHS_TO_WIN); refresh(true); },
  onStart() { startRound(state); refresh(true); },
  onAgain() { newRound(true); },
  onEnter() {
    if (state.phase === 'start') { startRound(state); refresh(true); }
    else if (state.phase === 'won' || state.phase === 'lost') newRound(true);
  },
});

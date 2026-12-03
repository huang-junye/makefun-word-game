// The spotlight: where the golden light can go, how it moves after a
// morph, and the player's two lifelines — nudging the light to another
// letter, and asking for a hint that keeps the chain alive.
import { morphsAt } from './word-data.js';

// Small seeded random generator, so screenshot scenes are reproducible.
export function createRng(seed = 1) {
  let state = seed >>> 0 || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRandom(random, items) {
  return items[Math.floor(random() * items.length)];
}

// Positions (other than `exceptPos`) where `word` can morph to an unused word.
export function viablePositions(word, exceptPos, usedWords) {
  const positions = [];
  for (let pos = 0; pos < 4; pos++) {
    if (pos === exceptPos) continue;
    if (morphsAt(word, pos).some((next) => !usedWords.has(next))) positions.push(pos);
  }
  return positions;
}

// Every legal morph from the lit letter that is not already in the chain.
export function legalMorphs(state) {
  return morphsAt(state.word, state.litPos).filter((next) => !state.usedWords.has(next));
}

// The light moves to a different letter that still has a legal morph,
// chosen at random; -1 means the word is a dead end.
export function chooseLitPosition(random, word, exceptPos, usedWords) {
  const positions = viablePositions(word, exceptPos, usedWords);
  return positions.length ? pickRandom(random, positions) : -1;
}

// A nudge moves the light to the next letter that still has a legal morph.
export function nudgeSpotlight(state) {
  if (state.phase !== 'playing') return state;
  const positions = viablePositions(state.word, state.litPos, state.usedWords);
  if (!positions.length) {
    state.message = { kind: 'warn', text: 'No other letter can morph from here, so a nudge cannot help.' };
    return state;
  }
  if (state.nudgesLeft <= 0) {
    state.message = { kind: 'warn', text: 'No nudges left this round.' };
    return state;
  }
  const ordered = positions.sort((a, b) => ((a - state.litPos + 4) % 4) - ((b - state.litPos + 4) % 4));
  state.litPos = ordered[0];
  state.nudgesLeft -= 1;
  state.hintWord = '';
  state.message = { kind: 'info', text: `Nudged. The light is now on letter ${state.litPos + 1}. ${state.nudgesLeft} nudges left.` };
  return state;
}

// A hint names one legal morph that keeps the chain alive for another move.
export function useHint(state, morphsToWin) {
  if (state.phase !== 'playing') return state;
  if (state.hintsLeft <= 0) {
    state.message = { kind: 'warn', text: 'No hints left this round.' };
    return state;
  }
  const options = legalMorphs(state);
  if (!options.length) {
    state.message = { kind: 'warn', text: 'No legal morph from here. Try a nudge.' };
    return state;
  }
  const alive = options.filter((next) => {
    const used = new Set(state.usedWords); used.add(next);
    return state.morphsDone + 1 >= morphsToWin || viablePositions(next, state.litPos, used).length > 0;
  });
  const choice = pickRandom(state.random, alive.length ? alive : options);
  state.hintsLeft -= 1;
  state.hintWord = choice;
  state.message = { kind: 'info', text: `Hint: try ${choice.toUpperCase()} (change letter ${state.litPos + 1} to ${choice[state.litPos].toUpperCase()}).` };
  return state;
}

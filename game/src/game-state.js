// Game state and rules for MORPHLIGHT. A golden spotlight lights one letter
// of a four-letter word; the player may change only that letter, and only
// into a real dictionary word. After every morph the light moves to a
// different letter. Ten morphs win; a word outside the dictionary costs a
// strike, and three strikes end the chain. Three nudges, three hints.
import { START_WORDS, LETTER_SCORE, isWord } from './word-data.js';
import { pickRandom, chooseLitPosition } from './spotlight.js';

export const MORPHS_TO_WIN = 10;
export const MAX_STRIKES = 3;
export const MAX_NUDGES = 3;
export const MAX_HINTS = 3;

export function createGame(random = Math.random) {
  const word = pickRandom(random, START_WORDS);
  const usedWords = new Set([word]);
  const litPos = chooseLitPosition(random, word, -1, usedWords);
  return {
    phase: 'start', word, litPos: litPos === -1 ? 0 : litPos,
    chain: [word], usedWords, morphsDone: 0, strikes: 0,
    nudgesLeft: MAX_NUDGES, hintsLeft: MAX_HINTS, score: 0,
    hintWord: '', lastMorph: null, random,
    message: { kind: 'info', text: 'Change only the lit letter. Make a real word.' },
  };
}

export function startRound(state) {
  state.phase = 'playing';
  state.message = { kind: 'info', text: `The light is on letter ${state.litPos + 1}. Change only that letter.` };
  return state;
}

function differingPositions(word, candidate) {
  const diffs = [];
  for (let i = 0; i < 4; i++) if (word[i] !== candidate[i]) diffs.push(i);
  return diffs;
}

// Try to morph the current word into `rawCandidate`. Only the lit letter
// may change; a non-dictionary word costs a strike, other mistakes do not.
export function tryMorph(state, rawCandidate) {
  if (state.phase !== 'playing') return state;
  const candidate = String(rawCandidate || '').trim().toLowerCase();
  state.hintWord = '';
  if (!/^[a-z]{4}$/.test(candidate)) {
    state.message = { kind: 'warn', text: 'Type a four-letter word, or press one letter key.' };
    return state;
  }
  if (candidate === state.word) {
    state.message = { kind: 'warn', text: 'That is the same word. The lit letter must change.' };
    return state;
  }
  const diffs = differingPositions(state.word, candidate);
  if (diffs.length !== 1 || diffs[0] !== state.litPos) {
    const names = diffs.map((i) => i + 1).join(' and ');
    state.message = { kind: 'warn', text: `Only letter ${state.litPos + 1} may change. Your word changed letter ${names}. No strike.` };
    return state;
  }
  if (!isWord(candidate)) {
    state.strikes += 1;
    state.lastMorph = null;
    if (state.strikes >= MAX_STRIKES) {
      state.phase = 'lost';
      state.message = { kind: 'bad', text: `"${candidate.toUpperCase()}" is not in the dictionary. Third strike: the chain ends.` };
    } else {
      state.message = { kind: 'bad', text: `"${candidate.toUpperCase()}" is not in the dictionary. Strike ${state.strikes} of ${MAX_STRIKES}.` };
    }
    return state;
  }
  if (state.usedWords.has(candidate)) {
    state.message = { kind: 'warn', text: `"${candidate.toUpperCase()}" is already in your chain. Find a new word.` };
    return state;
  }
  const usedPos = state.litPos;
  const points = LETTER_SCORE[candidate[usedPos]] + state.morphsDone;
  state.score += points;
  state.lastMorph = { from: state.word, to: candidate, pos: usedPos, points };
  state.word = candidate;
  state.chain.push(candidate);
  state.usedWords.add(candidate);
  state.morphsDone += 1;
  if (state.morphsDone >= MORPHS_TO_WIN) {
    state.phase = 'won';
    state.message = { kind: 'good', text: `Ten morphs! ${state.lastMorph.from.toUpperCase()} became ${candidate.toUpperCase()} for ${points} points.` };
    return state;
  }
  const nextLit = chooseLitPosition(state.random, candidate, usedPos, state.usedWords);
  if (nextLit === -1) {
    state.phase = 'lost';
    state.message = { kind: 'bad', text: `${candidate.toUpperCase()} is a dead end: the light has nowhere to go. Chain over.` };
    return state;
  }
  state.litPos = nextLit;
  state.message = { kind: 'good', text: `${state.lastMorph.from.toUpperCase()} -> ${candidate.toUpperCase()} (+${points}). The light moves to letter ${nextLit + 1}.` };
  return state;
}

// Pressing or clicking one letter tries that letter in the lit position.
export function tryLetter(state, letter) {
  const clean = String(letter || '').toLowerCase();
  if (!/^[a-z]$/.test(clean)) return state;
  const candidate = state.word.slice(0, state.litPos) + clean + state.word.slice(state.litPos + 1);
  return tryMorph(state, candidate);
}

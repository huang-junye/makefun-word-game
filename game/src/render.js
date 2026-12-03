// Rendering for MORPHLIGHT: builds the stage (tiles, letter keys, chain
// trail) once, then redraws it from the game state after every move, so
// the spotlight, feedback, score, strikes and chain are always readable.
import { MORPHS_TO_WIN, MAX_STRIKES } from './game-state.js';

const TILE_CENTERS = [-201, -67, 67, 201]; // px from stage centre, per letter

function el(id) { return document.getElementById(id); }

// Build the four letter tiles and the A-Z keys a mouse player clicks.
export function buildStage() {
  const tiles = el('tiles');
  tiles.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.innerHTML = `<div class="letter">?</div><div class="pos">LETTER ${i + 1}</div>`;
    tiles.appendChild(tile);
  }
  const keys = el('keys');
  keys.innerHTML = '';
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    const key = document.createElement('button');
    key.className = 'key';
    key.type = 'button';
    key.textContent = letter;
    key.dataset.letter = letter.toLowerCase();
    key.setAttribute('aria-label', `Try letter ${letter} in the lit position`);
    keys.appendChild(key);
  }
  const dots = el('morph-dots');
  dots.innerHTML = '';
  for (let i = 0; i < MORPHS_TO_WIN; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    dots.appendChild(dot);
  }
  const strikes = el('strike-marks');
  strikes.innerHTML = '';
  for (let i = 0; i < MAX_STRIKES; i++) {
    const mark = document.createElement('span');
    mark.className = 'strike';
    mark.textContent = 'X';
    strikes.appendChild(mark);
  }
}

function renderTiles(state) {
  const tiles = el('tiles').children;
  for (let i = 0; i < 4; i++) {
    tiles[i].querySelector('.letter').textContent = state.word[i].toUpperCase();
    tiles[i].classList.toggle('lit', state.phase === 'won' || i === state.litPos);
    tiles[i].classList.toggle('hint-ghost', i === state.litPos && Boolean(state.hintWord));
    const pos = tiles[i].querySelector('.pos');
    pos.textContent = state.phase === 'won'
      ? 'COMPLETE'
      : i === state.litPos && state.phase === 'playing' ? 'IN THE LIGHT' : `LETTER ${i + 1}`;
  }
  el('beam').style.left = `calc(50% + ${TILE_CENTERS[state.litPos]}px)`;
  el('beam').style.opacity = state.phase === 'won' ? '0' : '1';
}

function renderHud(state) {
  el('score').textContent = state.score;
  el('morph-count').textContent = `${state.morphsDone}/${MORPHS_TO_WIN}`;
  [...el('morph-dots').children].forEach((dot, i) => dot.classList.toggle('on', i < state.morphsDone));
  [...el('strike-marks').children].forEach((mark, i) => mark.classList.toggle('on', i < state.strikes));
  el('nudges-left').textContent = state.nudgesLeft;
  el('hints-left').textContent = state.hintsLeft;
  el('current-word').textContent = state.word.toUpperCase();
}

function renderMessage(state) {
  const box = el('message');
  box.textContent = state.message.text;
  box.className = `message ${state.message.kind}`;
}

function renderChain(state) {
  const chain = el('chain');
  chain.innerHTML = '';
  state.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'arrow';
      arrow.textContent = '->';
      chain.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = i === state.chain.length - 1 ? 'chip now' : 'chip';
    chip.textContent = word.toUpperCase();
    chain.appendChild(chip);
  });
}

function renderPanels(state) {
  const playing = state.phase === 'playing';
  const ended = state.phase === 'won' || state.phase === 'lost';
  el('howto').classList.toggle('hidden', playing || ended);
  el('controls').classList.toggle('hidden', !playing);
  el('start-row').classList.toggle('hidden', state.phase !== 'start');
  el('endpanel').classList.toggle('hidden', !ended);
  if (ended) {
    el('end-title').textContent = state.phase === 'won' ? 'Chain complete!' : 'The chain ends';
    el('end-text').textContent = state.phase === 'won'
      ? `Ten morphs, ${state.strikes} strike${state.strikes === 1 ? '' : 's'}, final score ${state.score}.`
      : `You reached morph ${state.morphsDone} of ${MORPHS_TO_WIN} with score ${state.score}. ${state.message.text}`;
    el('end-chain').textContent = state.chain.map((w) => w.toUpperCase()).join(' -> ');
  }
  for (const key of el('keys').children) key.disabled = !playing;
  el('word-input').disabled = !playing;
  el('morph-btn').disabled = !playing;
  el('nudge-btn').disabled = !playing || state.nudgesLeft <= 0;
  el('hint-btn').disabled = !playing || state.hintsLeft <= 0;
  el('nudge-btn').textContent = `Nudge the light (${state.nudgesLeft})`;
  el('hint-btn').textContent = `Hint (${state.hintsLeft})`;
}

// Redraw the whole stage from the current state.
export function renderGame(state) {
  renderTiles(state);
  renderHud(state);
  renderMessage(state);
  renderChain(state);
  renderPanels(state);
}

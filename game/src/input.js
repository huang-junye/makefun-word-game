// Input for MORPHLIGHT: mouse clicks on the letter keys and buttons, and
// keyboard play — press one letter key to try it in the lit position, or
// type a whole four-letter word and press Enter.

function el(id) { return document.getElementById(id); }

// Wire every control to the handlers main.js supplies.
export function bindInput(handlers) {
  el('keys').addEventListener('click', (event) => {
    const letter = event.target.dataset && event.target.dataset.letter;
    if (letter) handlers.onLetter(letter);
  });

  const input = el('word-input');
  function submitWord() {
    handlers.onWord(input.value);
    input.value = '';
    input.focus();
  }
  el('morph-btn').addEventListener('click', submitWord);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); submitWord(); }
  });
  // Keep the box to four letters as the player types.
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^a-zA-Z]/g, '').slice(0, 4);
  });

  el('nudge-btn').addEventListener('click', () => handlers.onNudge());
  el('hint-btn').addEventListener('click', () => handlers.onHint());
  el('start-btn').addEventListener('click', () => handlers.onStart());
  el('again-btn').addEventListener('click', () => handlers.onAgain());

  // One letter key anywhere (outside the word box) tries that letter.
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (document.activeElement === input) return;
    if (/^[a-zA-Z]$/.test(event.key)) handlers.onLetter(event.key.toLowerCase());
    if (event.key === 'Enter') handlers.onEnter();
  });
}

// Move keyboard focus to the word box when a round is live.
export function focusWordBox() {
  el('word-input').focus();
}

// Word data for MORPHLIGHT: the game's own dictionary of common four-letter
// words, the start words a round can begin from, and the score each letter
// is worth when a morph introduces it. A morph is legal exactly when the
// word it makes is in WORD_SET, so this file is the whole dictionary the
// game ever consults. Every word here is a real, common English word, and
// every start word was checked by a solver script: each one has a legal
// chain of ten morphs under the spotlight rule (only the lit letter may
// change, and the light moves to a different letter after every morph).

const WORD_TEXT = `
aide babe back bail bake bald bale ball balm band bane bang bank bard bare
bark barn base bash bask bass bath bats bead beak beam bean bear beat beef
been beep beer bees bell belt bend bent bile bill bind bins bird bite bits
blow blue blur boar boat boil bold bolt bond bone book boom boon boot bore
born bowl brag bran bray bred brew brim brow buck bulk bull bump buoy burn
burp bury bush busy cage cake calf call calm came camp cape caps card care
carp cars cart case cash cast cats cave cell chap char chat chew chic chin
chip chop chow cite city clad clam clan clap claw clay clip club clue coal
coat coax cock code coil coin coke cold colt come cone cook cool coop cope
cord core cork corn cost cots cove crab crag cram crew crib crop crow cube
cull curb curd cure curl curt cute cuts daft dale dame damn damp dare dark
darn dart dash date dawn daze dead deaf deal dean dear deck deed deem deep
deer deft dell dial dice died dies diet dill dime dine ding dire dirt dish
dive dock does dogs dole doll dome done doom door dose dots dove drag
dram draw drew drip drop dual duck dull dump dune earn ease east easy
eats face fade fail fair fake fame fare fast fate fear feat feed feel feet
fell felt fend fest file fill film find fine fins fire fish fist fits
five flag flap flat flaw flax flay flea fled flee flew flex flip flit flop
flow foal foil fold fond fool ford fore fork form fort foul four fowl
fuel full fume fund fury fuse gain gale gall game gash gate gave
gaze gear gill gist give glad glam glow glue goal goat gods goes
gold gone good gore grab grad gram gran gray grid grim grin grip grit grow
gust hail hair hall hand hard hash hate hats have head heal heap hear heat
heed heel heft held hell herd hide hike hill hind hire hits hive
hoes hold hole holy home hone hood hook hope horn hose host hour howl
hull hurl hush jade jail jeer join joke jump jury kale keen kick
kind king kink kite kits lace lack laid lair lake lame lamp land lane lard
lash last late lead lean left lend lice lick lied life
like lime line lite live loan lock loin lone look lord lore lose love luck
lure lush lute made mage maid mail main make male mall mane mare mash mate
mead meal mean meat meld mend mice mild mile mill mime mind mine mite moan
moat mock mode mold mole mood moon moor mope more morn move mull muse mush
mute nail name neat neck need nice nick nine node none nope pail pale pane
pear peat peer pier pike pile pill pine pipe pits pity plan
plat play poke pole pope pore pose pots prom prop race rage rail
rake rape rare rash rate rave read real reed reef reel rend rice ride
rind ripe rite rock rode role rope rose said sail sale same sand sane
sash seat seed sell send shin ship show skid skim skin skip
slaw sled slew slid slip slow slur snow sock soil sold some sore soul sour
stew stow tail tale tall tame tart teal team tear teen tell
than that then thin tied tier till tine toed toes toil told tome tone tore
torn tram trim tube tune turn vale vase veal vine wail wall wand
wane ware warn wart wash wean weed well will wind wine wore yarn
yell zeal zone time word work year take want seem keep help talk meet
open walk wait stay fall pass pull stop kill days song long high part asks
room area fact side both away ever much free
`;

export const WORDS = WORD_TEXT.split(/\s+/).filter(Boolean);
export const WORD_SET = new Set(WORDS);

// Solver-verified start words: each one has a legal ten-morph chain.
export const START_WORDS = [
  'ball', 'band', 'bare', 'base', 'bath', 'bead', 'beam', 'bear', 'beat',
  'bend', 'bile', 'bird', 'bite', 'blow', 'boat', 'bold', 'bone', 'book',
  'bore', 'born', 'bowl', 'bred', 'brew', 'buck', 'burn', 'bush', 'busy',
  'cage', 'cake', 'call', 'calm', 'came', 'camp', 'cape', 'card', 'care',
  'cart', 'case', 'cash', 'cast', 'cave', 'cell', 'chin', 'chip', 'city',
  'clam', 'clap', 'claw', 'clay', 'clip', 'club', 'clue', 'coal', 'coat',
  'code', 'coin', 'cold', 'come', 'cone', 'cook', 'cool', 'cope', 'cord',
  'core', 'corn', 'cost', 'cove', 'crab', 'crew', 'crib', 'crop', 'crow',
  'cube', 'cure', 'curl', 'cute',
];

// Points for the letter a morph brings in: rarer letters score more.
export const LETTER_SCORE = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

export function isWord(word) {
  return WORD_SET.has(String(word).toLowerCase());
}

// Every dictionary word reachable from `word` by changing only position `pos`.
export function morphsAt(word, pos) {
  const found = [];
  for (const candidate of WORDS) {
    if (candidate[pos] === word[pos]) continue;
    let same = true;
    for (let i = 0; i < 4; i++) {
      if (i !== pos && candidate[i] !== word[i]) { same = false; break; }
    }
    if (same) found.push(candidate);
  }
  return found;
}

// Every legal one-letter morph of `word`, grouped by the letter changed.
export function allMorphs(word) {
  return [0, 1, 2, 3].map((pos) => morphsAt(word, pos));
}

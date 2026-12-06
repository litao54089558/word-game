// The game's rules and state, with no drawing and no browser in it: the rhyme rounds, the
// timer, typing, scoring, the combo multiplier, hints and the rank. tick() advances one fixed
// step and returns what happened as bit flags, so the caller can react (and play sounds)
// without the state knowing about screens or audio. Nothing here allocates after createGame
// returns, except the small found-words arrays a round keeps.

import { COMBO_MAX, HINT_COST, POINTS_PER_LETTER, RANKS, ROUND, ROUND_BREAK } from './config.js';
import { FAMILIES, isKnownWord, rhymesWith, unfoundWords } from './words.js';
import { shuffle } from './random.js';

export const EVENT_VALID = 1;
export const EVENT_MISS = 2;
export const EVENT_ROUND_END = 4;
export const EVENT_GAME_OVER = 8;
export const EVENT_HINT = 16;

export const MISS_NOT_WORD = 'not-word';
export const MISS_NO_RHYME = 'no-rhyme';
export const MISS_ALREADY = 'already';

/** The rank title for a final score. */
export function rankFor(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank.title;
  return RANKS[RANKS.length - 1].title;
}

export function createGame(random) {
  const state = {
    screen: 'title',
    round: 0,
    timeLeft: ROUND.seconds,
    breakLeft: 0,
    score: 0,
    roundScore: 0,
    combo: 1,
    bestCombo: 1,
    typed: '',
    found: [],
    family: FAMILIES[0],
    families: [],
    message: '',
    messageKind: '',
    messageTime: 0,
    lastPoints: 0,
    lastWord: '',
    hintWord: '',
    totalWords: 0,
    bestWord: '',
    roundScores: [],
    roundWords: [],
    wordsLeft: 0,
  };

  function dealFamilies() {
    state.families = shuffle(FAMILIES, random).slice(0, ROUND.count);
  }

  function startRound(index) {
    state.round = index;
    state.family = state.families[index];
    state.timeLeft = ROUND.seconds;
    state.roundScore = 0;
    state.typed = '';
    state.found = [];
    state.message = '';
    state.messageKind = '';
    state.hintWord = '';
    state.wordsLeft = state.family.words.length;
  }

  function reset() {
    dealFamilies();
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.totalWords = 0;
    state.bestWord = '';
    state.roundScores = [];
    state.roundWords = [];
    state.lastPoints = 0;
    state.lastWord = '';
    startRound(0);
  }

  function showMessage(text, kind, seconds) {
    state.message = text;
    state.messageKind = kind;
    state.messageTime = seconds;
  }

  /**
   * Submit the typed word. A word in the round's family scores length x 10 x combo and grows
   * the combo; a known word that does not rhyme, a repeat, or an unknown word is a miss and
   * resets the combo to 1. Returns an event flag and, for a miss, its kind.
   */
  function submitWord() {
    const word = state.typed.trim().toLowerCase();
    state.typed = '';
    if (word === '') return 0;
    if (state.found.includes(word)) {
      state.combo = 1;
      showMessage(`"${word}" already found`, MISS_ALREADY, 1.2);
      return EVENT_MISS;
    }
    if (!isKnownWord(word)) {
      state.combo = 1;
      showMessage(`"${word}" is not in the word list`, MISS_NOT_WORD, 1.2);
      return EVENT_MISS;
    }
    if (!rhymesWith(word, state.family)) {
      state.combo = 1;
      showMessage(`"${word}" does not rhyme with ${state.family.target}`, MISS_NO_RHYME, 1.2);
      return EVENT_MISS;
    }
    const points = word.length * POINTS_PER_LETTER * state.combo;
    state.score += points;
    state.roundScore += points;
    state.lastPoints = points;
    state.lastWord = word;
    state.found.push(word);
    state.totalWords += 1;
    if (state.bestWord === '' || word.length > state.bestWord.length) state.bestWord = word;
    state.wordsLeft = state.family.words.length - state.found.length;
    showMessage(`+${points}  ${word.toUpperCase()}!`, 'good', 1.0);
    state.combo = Math.min(COMBO_MAX, state.combo + 1);
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    return EVENT_VALID;
  }

  /** Reveal one unfound word of the round for HINT_COST points. Never breaks the combo. */
  function useHint() {
    const left = unfoundWords(state.family, state.found);
    if (left.length === 0) {
      showMessage('No words left to reveal', 'info', 1.2);
      return 0;
    }
    if (state.score < HINT_COST) {
      showMessage(`A hint costs ${HINT_COST} points`, 'info', 1.2);
      return 0;
    }
    const word = left[Math.floor(random() * left.length)];
    state.score -= HINT_COST;
    state.roundScore = Math.max(0, state.roundScore - HINT_COST);
    state.hintWord = word;
    showMessage(`Hint: ${word.toUpperCase()}  (-${HINT_COST})`, 'hint', 1.6);
    return EVENT_HINT;
  }

  function endRound() {
    state.roundScores.push(state.roundScore);
    state.roundWords.push(state.found.length);
    if (state.round + 1 >= ROUND.count) {
      state.screen = 'over';
      return EVENT_GAME_OVER;
    }
    state.screen = 'round';
    state.breakLeft = ROUND_BREAK;
    return EVENT_ROUND_END;
  }

  function nextRound() {
    startRound(state.round + 1);
    state.screen = 'play';
  }

  /** One fixed step: the round clock, the feedback message, and the round-break countdown. */
  function tick(dt) {
    if (state.screen === 'play') {
      state.timeLeft -= dt;
      if (state.messageTime > 0) state.messageTime = Math.max(0, state.messageTime - dt);
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        return endRound();
      }
      return 0;
    }
    if (state.screen === 'round') {
      state.breakLeft -= dt;
      if (state.breakLeft <= 0) {
        nextRound();
        return 0;
      }
    }
    return 0;
  }

  reset();
  return { state, reset, submitWord, useHint, nextRound, tick };
}

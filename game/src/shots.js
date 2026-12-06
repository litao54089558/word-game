// The screenshot scenes behind ?shot=start|play|round|end. Each one plays the real rules
// forward from a fresh game for a fixed number of steps, steered by a simple autopilot that
// types words from the round's own family, so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { STEP } from './config.js';
import { unfoundWords } from './words.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 18;
const ROUND_SECONDS = 32;
/** Seconds between the autopilot's words: a word every few seconds, like a thinking player. */
const WORD_EVERY = 3;

/** Type `word` into the game and submit it, letter by letter as a player would. */
function typeWord(game, word) {
  for (const ch of word) {
    if (game.state.typed.length < 16) game.state.typed += ch;
  }
  game.submitWord();
}

/**
 * Play `seconds` of a round, typing a fresh word from the family every WORD_EVERY seconds.
 * Returns the event flags of the last tick (so the caller knows a round ended).
 */
function playFor(game, seconds) {
  let events = 0;
  let nextWordAt = 1.5;
  for (let t = 0; t < seconds; t += STEP) {
    events = game.tick(STEP);
    if (events !== 0) return events;
    if (t >= nextWordAt) {
      const left = unfoundWords(game.state.family, game.state.found);
      if (left.length > 0) typeWord(game, left[0]);
      nextWordAt += WORD_EVERY;
    }
  }
  return events;
}

/**
 * Set `game` to the named scene (start, play, round or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  game.reset();
  game.state.screen = 'title';
  if (name !== 'play' && name !== 'round' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) game.tick(STEP);
    return { screen: 'title', best: 0 };
  }
  game.state.screen = 'play';
  if (name === 'play') {
    playFor(game, PLAY_SECONDS);
    return { screen: 'play', best: game.state.score };
  }
  if (name === 'round') {
    playFor(game, ROUND_SECONDS);
    return { screen: 'round', best: game.state.score };
  }
  // End: play the whole game through all three rounds, waiting out each round break.
  for (let round = 0; round < 3; round += 1) {
    playFor(game, ROUND_SECONDS + 2);
    while (game.state.screen === 'round') game.tick(STEP);
    if (game.state.screen === 'over') break;
  }
  return { screen: 'over', best: game.state.score };
}

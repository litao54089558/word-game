// Boot and the one loop: input events are drained every frame, the game advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between five screens: title, play, round summary, paused and game over.
//
// ?seed=N fixes the rhyme families. ?shot=start|play|round|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { BEST_KEY, HINT_COST, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, EVENT_GAME_OVER, EVENT_HINT, EVENT_MISS, EVENT_ROUND_END, EVENT_VALID } from './state.js';
import { createInput, KEY_BACKSPACE, KEY_CHAR, KEY_CLICK, KEY_CONFIRM, KEY_HINT, KEY_PAUSE, KEY_SUBMIT } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, HINT_BUTTON, PAUSE_BUTTON, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas, (x, y) => renderer.toLogical(x, y));
const audio = createAudio();
const state = game.state;

/** Read-only handle for play-testing (typing, scoring, the clock) from the outside. */
window.__rhymeRush = { game, state };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.best, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each word.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    state.screen = SCREEN_PLAY;
    audio.unlock();
    audio.play('click');
    announce(`Playing. Rhyme with ${state.family.target}.`);
  }

  function endGame() {
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    audio.play('over');
    announce(`Game over. Score ${state.score}. Best ${best}.`);
  }

  function handleEvent(event) {
    audio.unlock();
    if (event.type === KEY_CHAR) {
      if (state.screen === SCREEN_PLAY && state.typed.length < input.MAX_TYPED) state.typed += event.ch;
      return;
    }
    if (event.type === KEY_BACKSPACE) {
      if (state.screen === SCREEN_PLAY) state.typed = state.typed.slice(0, -1);
      return;
    }
    if (event.type === KEY_SUBMIT) {
      if (state.screen === SCREEN_PLAY) {
        const events = game.submitWord();
        if (events & EVENT_VALID) audio.play('valid');
        else if (events & EVENT_MISS) audio.play('miss');
      } else if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER) startGame();
      else if (state.screen === SCREEN_ROUND) game.nextRound();
      return;
    }
    if (event.type === KEY_HINT) {
      if (state.screen === SCREEN_PLAY) {
        if (game.useHint() & EVENT_HINT) audio.play('hint');
      }
      return;
    }
    if (event.type === KEY_PAUSE) {
      if (state.screen === SCREEN_PLAY) {
        state.screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (state.screen === SCREEN_PAUSED) {
        state.screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (event.type === KEY_CONFIRM) {
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER) startGame();
      else if (state.screen === SCREEN_ROUND) game.nextRound();
      else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
      return;
    }
    if (event.type === KEY_CLICK) {
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER) {
        startGame();
        return;
      }
      if (state.screen === SCREEN_ROUND) {
        game.nextRound();
        return;
      }
      if (state.screen === SCREEN_PAUSED) {
        state.screen = SCREEN_PLAY;
        return;
      }
      if (state.screen === SCREEN_PLAY) {
        if (inside(event, HINT_BUTTON)) {
          if (game.useHint() & EVENT_HINT) audio.play('hint');
        } else if (inside(event, PAUSE_BUTTON)) {
          state.screen = SCREEN_PAUSED;
          announce('Paused.');
        }
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    for (const event of input.takeEvents()) handleEvent(event);
    while (accumulator >= STEP && (state.screen === SCREEN_PLAY || state.screen === SCREEN_ROUND)) {
      const events = game.tick(STEP);
      if (events & EVENT_ROUND_END) {
        audio.play('round');
        announce(`Round over. Score ${state.score}.`);
      } else if (events & EVENT_GAME_OVER) {
        endGame();
      }
      accumulator -= STEP;
    }
    if (state.screen !== SCREEN_PLAY && state.screen !== SCREEN_ROUND) accumulator = 0;
    renderer.draw(state, state.screen, best, now);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  // M toggles sound without going through the event queue.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.repeat) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
  });

  announce('Rhyme Rush. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// Keyboard and pointer input for a typing game. Letters go into a queue the loop drains, so a
// fast typist never loses a keystroke; one-shot presses (submit, hint, start, pause) are
// queued the same way. Clicks are reported in the playfield's logical coordinates, so the loop
// can hit-test the buttons the renderer draws.

export const KEY_CHAR = 'char';
export const KEY_BACKSPACE = 'backspace';
export const KEY_SUBMIT = 'submit';
export const KEY_HINT = 'hint';
export const KEY_CONFIRM = 'confirm';
export const KEY_PAUSE = 'pause';
export const KEY_CLICK = 'click';

const HINT = new Set(['KeyH']);
const PAUSE = new Set(['KeyP', 'Escape']);
const SUBMIT = new Set(['Enter', 'NumpadEnter']);
const CONFIRM = new Set(['Space']);

/** Longest word a player can type; longer words cannot be in the word list. */
const MAX_TYPED = 16;

export function createInput(target, toLogical) {
  const queue = [];

  function push(event) {
    queue.push(event);
  }

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === 'Backspace') {
      if (!event.repeat) push({ type: KEY_BACKSPACE });
      event.preventDefault();
      return;
    }
    if (SUBMIT.has(event.code)) {
      if (!event.repeat) push({ type: KEY_SUBMIT });
      event.preventDefault();
      return;
    }
    if (HINT.has(event.code)) {
      if (!event.repeat) push({ type: KEY_HINT });
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      if (!event.repeat) push({ type: KEY_PAUSE });
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) push({ type: KEY_CONFIRM });
      event.preventDefault();
      return;
    }
    if (/^Key[A-Z]$/.test(event.code)) {
      push({ type: KEY_CHAR, ch: event.code.slice(3).toLowerCase() });
      event.preventDefault();
    }
  });

  target.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    push({ type: KEY_CLICK, x: point.x, y: point.y });
  });

  // A key released while the tab is hidden never sends keyup; nothing here is held, so there
  // is nothing to let go of, but a blur still clears a half-typed queue of repeats.
  window.addEventListener('blur', () => {
    queue.length = 0;
  });

  return {
    /** Every input event since the last call, in order. */
    takeEvents() {
      if (queue.length === 0) return queue;
      const taken = queue.slice();
      queue.length = 0;
      return taken;
    },
    MAX_TYPED,
  };
}

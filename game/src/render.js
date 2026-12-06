// Drawing only: the game's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// shapes and canvas text: a big rhyme target, the typed word, found-word chips, the timer bar
// and the combo. The screens are built to read at a glance when shrunk: the title screen
// carries the rules, the play screen the target and the score, the round screen its summary,
// and the game-over screen the final score and rank.
import { COMBO_MAX, FIELD, FONT, HINT_COST, PALETTE, ROUND } from './config.js';
import { rankFor } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Clickable buttons on the play screen, in logical coordinates, for the loop to hit-test. */
export const HINT_BUTTON = { x: 1016, y: 644, w: 128, h: 44 };
export const PAUSE_BUTTON = { x: 1156, y: 644, w: 100, h: 44 };

/** Faint oversized letters that texture the backdrop, fixed so every frame looks the same. */
const BACKDROP_LETTERS = [
  { ch: 'R', x: 70, y: 640, size: 220 },
  { ch: 'h', x: 1080, y: 260, size: 200 },
  { ch: 'y', x: 240, y: 180, size: 150 },
  { ch: 'm', x: 900, y: 680, size: 170 },
  { ch: 'e', x: 620, y: 120, size: 130 },
];

function roundRect(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function font(size, weight) {
    const key = `${weight} ${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, weight) {
    context.font = font(size, weight ?? 400);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function measure(value, size, weight) {
    context.font = font(size, weight ?? 400);
    return context.measureText(value).width;
  }

  /** Client (mouse) coordinates into the playfield's logical coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const deviceX = (clientX - rect.left) * ratio;
    const deviceY = (clientY - rect.top) * ratio;
    return { x: (deviceX - view.x) / view.scale, y: (deviceY - view.y) / view.scale };
  }

  function drawBackdrop() {
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.font = font(220, 900);
    context.fillStyle = 'rgba(245, 239, 224, 0.045)';
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    for (const letter of BACKDROP_LETTERS) {
      context.font = font(letter.size, 900);
      context.fillText(letter.ch, letter.x, letter.y);
    }
  }

  function drawTimerBar(state) {
    const fraction = Math.max(0, state.timeLeft / ROUND.seconds);
    const width = FIELD.width - 48;
    context.fillStyle = PALETTE.panelEdge;
    roundRect(context, 24, 66, width, 10, 5);
    context.fill();
    const low = state.timeLeft <= 10;
    context.fillStyle = low ? PALETTE.coral : PALETTE.amber;
    if (fraction > 0) {
      roundRect(context, 24, 66, width * fraction, 10, 5);
      context.fill();
    }
  }

  function drawHud(state, best) {
    context.textBaseline = 'alphabetic';
    text('SCORE', 24, 30, 16, PALETTE.muted, 'left', 700);
    text(String(state.score), 24, 58, 30, PALETTE.ink, 'left', 800);
    text(`ROUND ${state.round + 1} / ${ROUND.count}`, FIELD.width / 2, 30, 16, PALETTE.muted, 'center', 700);
    const seconds = Math.ceil(state.timeLeft);
    const timeColor = state.timeLeft <= 10 ? PALETTE.coral : PALETTE.ink;
    text(`${seconds}s`, FIELD.width - 24, 58, 30, timeColor, 'right', 800);
    text('TIME', FIELD.width - 24, 30, 16, PALETTE.muted, 'right', 700);
    drawTimerBar(state);
    text(`BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 58, 16, PALETTE.faint, 'center', 700);
  }

  function drawTarget(state) {
    text('RHYME WITH', FIELD.width / 2, 148, 20, PALETTE.muted, 'center', 700);
    text(state.family.target, FIELD.width / 2, 248, 108, PALETTE.amber, 'center', 900);
    const ending = state.family.ending;
    const endingWidth = measure(ending, 22, 700) + 28;
    const x = (FIELD.width - endingWidth) / 2;
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, 262, endingWidth, 36, 18);
    context.fill();
    text(ending, FIELD.width / 2, 288, 22, PALETTE.sky, 'center', 700);
  }

  function drawInputBox(state, caretOn) {
    const box = { x: 340, y: 318, w: 600, h: 64 };
    context.fillStyle = PALETTE.panel;
    roundRect(context, box.x, box.y, box.w, box.h, 12);
    context.fill();
    context.strokeStyle = state.messageKind === 'good' ? PALETTE.mint : PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(context, box.x, box.y, box.w, box.h, 12);
    context.stroke();
    const typed = state.typed.toUpperCase();
    const display = typed === '' ? 'type a rhyming word…' : typed;
    const color = typed === '' ? PALETTE.faint : PALETTE.ink;
    text(display, FIELD.width / 2, box.y + 43, 30, color, 'center', 700);
    if (caretOn && typed !== '') {
      const width = measure(typed, 30, 700);
      const caretX = FIELD.width / 2 + width / 2 + 8;
      context.fillStyle = PALETTE.amber;
      context.fillRect(caretX, box.y + 18, 3, 30);
    }
    if (state.message !== '' && state.messageTime > 0) {
      const colorFor = { good: PALETTE.mint, hint: PALETTE.sky, info: PALETTE.muted }[state.messageKind] ?? PALETTE.coral;
      text(state.message, FIELD.width / 2, box.y + 96, 22, colorFor, 'center', 700);
    } else {
      text('Enter to score  ·  H hint (−15)  ·  P pause', FIELD.width / 2, box.y + 96, 18, PALETTE.faint, 'center', 400);
    }
  }

  function drawFoundWords(state) {
    const words = state.found;
    text(`WORDS FOUND  ${words.length} / ${state.family.words.length}`, 24, 452, 16, PALETTE.muted, 'left', 700);
    if (words.length === 0) {
      text('No words yet — the first rhyme is the hardest.', 24, 490, 20, PALETTE.faint, 'left', 400);
      return;
    }
    let x = 24;
    let y = 470;
    const chipH = 38;
    const gap = 10;
    for (let i = 0; i < words.length; i += 1) {
      const word = words[i].toUpperCase();
      const w = measure(word, 20, 700) + 28;
      if (x + w > FIELD.width - 24) {
        x = 24;
        y += chipH + gap;
        if (y > 620) break;
      }
      context.fillStyle = i === words.length - 1 ? '#3a2f10' : PALETTE.panel;
      roundRect(context, x, y, w, chipH, 10);
      context.fill();
      if (i === words.length - 1) {
        context.strokeStyle = PALETTE.amber;
        context.lineWidth = 1.5;
        roundRect(context, x, y, w, chipH, 10);
        context.stroke();
      }
      text(word, x + w / 2, y + 26, 20, i === words.length - 1 ? PALETTE.gold : PALETTE.ink, 'center', 700);
      x += w + gap;
    }
  }

  function drawBottomBar(state) {
    const comboColor = state.combo >= COMBO_MAX ? PALETTE.gold : state.combo >= 3 ? PALETTE.amber : PALETTE.muted;
    text('COMBO', 24, 660, 16, PALETTE.muted, 'left', 700);
    text(`×${state.combo}`, 24, 690, 30, comboColor, 'left', 800);
    const hintLabel = `HINT  −${HINT_COST}`;
    context.fillStyle = PALETTE.panel;
    roundRect(context, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    roundRect(context, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 10);
    context.stroke();
    text(hintLabel, HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 29, 18, PALETTE.sky, 'center', 700);
    context.fillStyle = PALETTE.panel;
    roundRect(context, PAUSE_BUTTON.x, PAUSE_BUTTON.y, PAUSE_BUTTON.w, PAUSE_BUTTON.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    roundRect(context, PAUSE_BUTTON.x, PAUSE_BUTTON.y, PAUSE_BUTTON.w, PAUSE_BUTTON.h, 10);
    context.stroke();
    text('II PAUSE', PAUSE_BUTTON.x + PAUSE_BUTTON.w / 2, PAUSE_BUTTON.y + 29, 18, PALETTE.ink, 'center', 700);
  }

  /** A centred panel, or one placed at `topY` when the screen already uses the top (the title screen). */
  function drawPanel(title, lines, prompt, titleColor, topY) {
    const width = 760;
    const height = 150 + lines.length * 34 + 64;
    const x = (FIELD.width - width) / 2;
    const y = topY ?? (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, width, height, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    roundRect(context, x, y, width, height, 16);
    context.stroke();
    text(title, FIELD.width / 2, y + 74, 46, titleColor ?? PALETTE.ink, 'center', 900);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i].text, FIELD.width / 2, y + 132 + i * 34, lines[i].size ?? 21, lines[i].color ?? PALETTE.muted, 'center', lines[i].weight ?? 400);
    }
    text(prompt, FIELD.width / 2, y + height - 28, 22, PALETTE.amber, 'center', 700);
  }

  function drawTitle(state, best) {
    text('RHYME RUSH', FIELD.width / 2, 104, 92, PALETTE.amber, 'center', 900);
    text('the 90-second rhyming race', FIELD.width / 2, 140, 26, PALETTE.ink, 'center', 700);
    const lines = [
      { text: 'A big word appears. Type words that rhyme with it.', size: 21, color: PALETTE.ink, weight: 700 },
      { text: '30 seconds a round, 3 rounds — race the clock.', size: 20 },
      { text: 'Every word scores its letters × 10 × your combo.', size: 20 },
      { text: 'Chain words without a miss to raise the combo to ×5.', size: 20 },
      { text: 'A wrong rhyme, a repeat, or a made-up word breaks the combo.', size: 20 },
      { text: 'Stuck? H reveals a word for 15 points. Enter to play, H hint, P pause.', size: 20 },
      { text: '', size: 20 },
      { text: `BEST  ${best}`, size: 22, color: PALETTE.gold, weight: 700 },
    ];
    drawPanel('HOW TO PLAY', lines, 'Press Space or click to start', PALETTE.sky, 168);
  }

  function drawRound(state) {
    const roundScore = state.roundScores[state.round] ?? 0;
    const roundWords = state.roundWords[state.round] ?? 0;
    const next = state.families[state.round + 1];
    const lines = [
      { text: `Round score  +${roundScore}   ·   ${roundWords} word${roundWords === 1 ? '' : 's'} found`, size: 24, color: PALETTE.ink, weight: 700 },
      { text: `Total so far  ${state.score}`, size: 22, color: PALETTE.muted },
      { text: next ? `Next rhyme: ${next.target}  (${next.ending})` : '', size: 24, color: PALETTE.amber, weight: 700 },
      { text: '', size: 20 },
    ];
    const seconds = Math.max(0, Math.ceil(state.breakLeft));
    drawPanel(`ROUND ${state.round + 1} DONE!`, lines, `Next round in ${seconds}s — click or press Space to go now`, PALETTE.mint);
  }

  function drawPaused() {
    drawPanel('PAUSED', [{ text: 'The clock is waiting for you.', size: 22 }], 'Press P or click to resume', PALETTE.sky);
  }

  function drawOver(state, best) {
    const lines = [
      { text: `FINAL SCORE  ${state.score}`, size: 30, color: PALETTE.gold, weight: 900 },
      { text: `Rank: ${rankFor(state.score)}`, size: 26, color: PALETTE.amber, weight: 800 },
      { text: `${state.totalWords} words found  ·  best word ${state.bestWord.toUpperCase() || '—'}  ·  best combo ×${state.bestCombo}`, size: 21 },
      { text: `Best score  ${best}`, size: 21, color: PALETTE.muted },
    ];
    drawPanel("TIME'S UP!", lines, 'Press Space or click to play again', PALETTE.coral);
  }

  /** Paint one frame for the screen the game is on. `nowMs` drives the caret blink. */
  function draw(state, screen, best, nowMs) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBackdrop();
    const caretOn = Math.floor(nowMs / 500) % 2 === 0;
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawHud(state, best);
    if (screen === SCREEN_PLAY) {
      drawTarget(state);
      drawInputBox(state, caretOn);
      drawFoundWords(state);
      drawBottomBar(state);
    } else if (screen === SCREEN_ROUND) {
      drawRound(state);
    } else if (screen === SCREEN_PAUSED) {
      drawPaused();
    } else if (screen === SCREEN_OVER) {
      drawOver(state, best);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}

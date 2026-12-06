// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of play in each round, and how many rounds a game has. */
export const ROUND = { seconds: 30, count: 3 };

/** Seconds the round-summary screen waits before the next round can start (a click starts it sooner). */
export const ROUND_BREAK = 4;

/** Points for a word: its length times POINTS_PER_LETTER times the combo multiplier. */
export const POINTS_PER_LETTER = 10;
/** The combo multiplier grows by one per valid word in a row, up to this. A miss resets it to 1. */
export const COMBO_MAX = 5;
/** Points a hint costs. A hint reveals one word you have not found yet, and never breaks a combo. */
export const HINT_COST = 15;

/** Score thresholds for the rank title shown on the game-over screen. A near-perfect run
 *  (a word every 3 seconds at full combo) scores a little over 6000, so the top rank is a
 *  stretch goal, not a participation prize. */
export const RANKS = [
  { min: 4000, title: 'Poet Laureate' },
  { min: 2800, title: 'Rhyme Master' },
  { min: 1800, title: 'Word Juggler' },
  { min: 1000, title: 'Rhyme Rookie' },
  { min: 0, title: 'First Rhymer' },
];

export const PALETTE = {
  backdrop: '#14161f',
  panel: '#1d2130',
  panelEdge: '#2c3247',
  ink: '#f5efe0',
  muted: '#9aa3b8',
  faint: '#6b7386',
  amber: '#f2b234',
  amberDeep: '#d18f10',
  coral: '#ff6b5e',
  mint: '#5ee6a8',
  sky: '#6ec6ff',
  violet: '#b79cff',
  gold: '#ffd76a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'rhyme-rush.best';

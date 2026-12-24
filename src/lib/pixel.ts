/** 14-row pixel lettering used by the wordmark, intro, stage and footer. */
export type Cell = { x: number; y: number; lime: boolean };
type Fn = (x: number, y: number) => boolean;
const inset = (y: number) => [4, 3, 2, 1, 0][Math.min(y, 4)];
const A = (w: number): Fn => (x, y) => {
  const n = inset(y);
  if (x < n || x >= w - n) return false;
  if (y < 2 || y === 8 || y === 9) return true;
  return x < n + 2 || x >= w - n - 2;
};
const L = (): Fn => (x, y) => x < 2 || y > 11;
const I = (): Fn => () => true;
const U = (w: number): Fn => (x, y) => {
  const n = inset(13 - y);
  if (x < n || x >= w - n) return false;
  return y > 11 || x < n + 2 || x >= w - n - 2;
};
const N = (w: number): Fn => (x, y) => {
  if (x < 2 || x >= w - 2) return true;
  const c = 2 + ((y - 1) * (w - 6)) / 11;
  return y > 0 && y < 13 && x >= c - 0.5 && x < c + 2.2;
};
const raster = (fn: Fn, w: number, ox: number, lime = false) => {
  const out: Cell[] = [];
  for (let y = 0; y < 14; y++) for (let x = 0; x < w; x++) if (fn(x, y)) out.push({ x: x + ox, y, lime });
  return out;
};
export const ROWS = 14;
export const COLS = 101;
export const WORDMARK: Cell[] = [
  ...raster(A(14), 14, 0), ...raster(L(), 14, 15), ...raster(I(), 2, 30),
  ...raster(A(36), 36, 34, true), ...raster(U(14), 14, 71), ...raster(N(15), 15, 86),
];
/** counter (the enclosed hole) of the wide lime A, used as the intro doorway */
export const DOOR = { x0: 36, x1: 68, y0: 2, y1: 8 };
export const LETTER_A: Cell[] = raster(A(18), 18, 0, true);

const bowl = (w: number, open = false): Fn => (x, y) => { const n = inset(Math.min(y, 13 - y)); if (x < n || x >= w - n) return false; if (y < 2 || y > 11) return true; if (x < n + 2) return true; return x >= w - n - 2 && !(open && y > 4 && y < 9); };
const GLYPH: Record<string, [number, Fn]> = {
  A: [12, A(12)], U: [12, U(12)], I: [2, I()], L: [10, L()], O: [13, bowl(13)], C: [12, bowl(12, true)],
  T: [10, (x, y) => y < 2 || x === 4 || x === 5], E: [10, (x, y) => x < 2 || y < 2 || y > 11 || ((y === 6 || y === 7) && x < 9)],
  S: [11, (x, y) => (y < 2 && x > 0) || (y > 11 && x < 10) || ((y === 6 || y === 7) && x > 0 && x < 10) || (y > 0 && y < 7 && x < 2) || (y > 6 && y < 13 && x > 8)],
  B: [11, (x, y) => x < 2 || ((y < 2 || y > 11 || y === 6 || y === 7) && x < 10) || (x > 8 && y !== 0 && y !== 13 && y !== 6 && y !== 7)],
  D: [12, (x, y) => { const n = inset(Math.min(y, 13 - y)); return x < 2 || ((y < 2 || y > 11) && x < 12 - n) || (x >= 10 - n && x < 12 - n); }],
  R: [11, (x, y) => x < 2 || ((y < 2 || y === 6 || y === 7) && x < 10) || (x > 8 && y > 0 && y < 6) || (y > 7 && x >= y - 5 && x < y - 2.6)],
  M: [14, (x, y) => x < 2 || x > 11 || (y < 8 && (Math.abs(x - y) < 1.1 || Math.abs(13 - x - y) < 1.1))],
};
/** a word in the wordmark's lettering; one letter is lime */
export function word(text: string, limeAt: number) { let ox = 0; const cells: Cell[] = []; [...text].forEach((ch, i) => { const [w, fn] = GLYPH[ch]; cells.push(...raster(fn, w, ox, i === limeAt)); ox += w + 2; }); return { cells, cols: ox - 2 }; }
export const MODES = [
  { w: 'TEST', at: 1, line: 'Find it before they do.' }, { w: 'BUILD', at: 0, line: 'Sites and emails that hold up.' },
  { w: 'AUTOMATE', at: 4, line: 'Let the boring work run itself.' }, { w: 'CREATE', at: 3, line: 'Reels, posts and stories.' },
];
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

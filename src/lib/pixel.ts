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

/** 1 = dark voxel, 2 = lime voxel */
export const SHAPES: Record<'test' | 'build' | 'automate' | 'create', string[]> = {
  test: ['......1......', '...1111111...', '1111111111111', '1111111111211', '1111111112221', '1111111122211', '1121111222111', '1122112221111', '.12222221111.', '.11222211111.', '..112211111..', '...1111111...', '.....111.....'],
  build: ['...11....22.11...', '..111....22.111..', '.111....22...111.', '111.....22....111', '.111...22....111.', '..111..22...111..', '...11.22....11...'],
  automate: ['.....111.....', '.11..111..11.', '.11111111111.', '..111111111..', '..111222111..', '11112...21111', '11112...21111', '11112...21111', '..111222111..', '..111111111..', '.11111111111.', '.11..111..11.', '.....111.....'],
  create: ['.1111111111111.', '111111111111111', '111112111111111', '111112221111111', '111112222211111', '111112222222111', '111112222211111', '111112221111111', '111112111111111', '111111111111111', '.1111111111111.'],
};
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

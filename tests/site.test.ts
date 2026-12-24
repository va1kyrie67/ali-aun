import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANIMATED, BRAND, REAL, REELS, ROUNDS, WORK } from '../src/lib/work';
import { COLS, ROWS, MODES, WORDMARK, word } from '../src/lib/pixel';
describe('content', () => {
  it('keeps the five approved work rows', () => { expect(WORK.map((w) => w.slug)).toEqual(['quality', 'web', 'email', 'automation', 'content']); });
  it('has every image and reel on disk', () => {
    for (const p of [...WORK.flatMap((w) => [w.img, ...w.items.map((i) => i.img)]), ...[...BRAND, ...ANIMATED, ...REAL].flatMap((r) => [`/reels/${r.id}.mp4`, `/reels/${r.id}.webp`]), ...WORK.flatMap((w) => w.items.flatMap((i) => [...(i.mails ?? []).flat().map((m) => `/mail/${m}.webp`), ...(i.pics ?? []), ...(i.skins ?? []).flatMap((k) => [`/work/dark-${k}.webp`, `/work/light-${k}-s.webp`])])), ...WORK.map((w) => `/icons/${w.model}.webp`), ...WORK.flatMap((w) => [w, ...w.items]).map((w) => w.img.replace('.webp', '-s.webp'))]) expect(existsSync('public' + p), p).toBe(true);
  });
  it('sends Sig Signature links to its own channels', () => { const l = WORK[4].strips![0].links.map((x) => x.href).join(); expect(l).toContain('sigsignature_com'); expect(l).not.toContain('the_nevon'); });
  it('home strip never repeats a clip', () => { expect(new Set(REELS.map((r) => r.id)).size).toBe(REELS.length); });
  it('schedule really adds up to 24', () => { expect(ROUNDS.reduce((a, r) => a + r.n, 0)).toBe(24); expect(readFileSync('src/components/WorkPage.tsx', 'utf8')).toContain('24 posts a day'); });
});
describe('pixels', () => {
  it('wordmark stays in its grid', () => { for (const c of WORDMARK) { expect(c.x).toBeLessThan(COLS); expect(c.y).toBeLessThan(ROWS); } });
  it('spells every mode', () => { for (const m of MODES) { const { cells, cols } = word(m.w, m.at); expect(cells.length).toBeGreaterThan(100); expect(Math.max(...cells.map((c) => c.x))).toBe(cols - 1); expect(cells.some((c) => c.lime)).toBe(true); } });
});

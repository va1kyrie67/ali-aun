import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REELS, ROUNDS, WORK } from '../src/lib/work';
import { COLS, ROWS, SHAPES, WORDMARK } from '../src/lib/pixel';
describe('content', () => {
  it('keeps the five approved work rows', () => { expect(WORK.map((w) => w.slug)).toEqual(['quality', 'web', 'email', 'automation', 'content']); });
  it('has every image and reel on disk', () => {
    for (const p of [...WORK.flatMap((w) => [w.img, ...w.items.map((i) => i.img)]), ...REELS.flatMap((r) => [`/reels/${r.id}.mp4`, `/reels/${r.id}.jpg`])]) expect(existsSync('public' + p), p).toBe(true);
  });
  it('sends Sig Signature links to its own channels', () => { const l = WORK[4].items[0].links.map((x) => x.href).join(); expect(l).toContain('sigsignature_com'); expect(l).not.toContain('the_nevon'); });
  it('schedule really adds up to 24', () => { expect(ROUNDS.reduce((a, r) => a + r.n, 0)).toBe(24); expect(readFileSync('src/components/WorkPage.tsx', 'utf8')).toContain('24 posts a day'); });
});
describe('pixels', () => {
  it('wordmark stays in its grid', () => { for (const c of WORDMARK) { expect(c.x).toBeLessThan(COLS); expect(c.y).toBeLessThan(ROWS); } });
  it('voxel shapes are rectangular', () => { for (const s of Object.values(SHAPES)) expect(new Set(s.map((r) => r.length)).size).toBe(1); });
});

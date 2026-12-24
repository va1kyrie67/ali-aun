'use client';
/** Pictures first, then videos one after another. Several at once starve each other on a slow line and leave empty cards. */
const line: HTMLVideoElement[] = []; let busy = false;
const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), once = (v: Element, e: string) => new Promise<void>((r) => v.addEventListener(e, () => r(), { once: true }));
const thin = () => { const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return !!c && (!!c.saveData || /2g/.test(c.effectiveType ?? '')); };
let pics: Promise<unknown> = Promise.resolve();
/** fetch every picture of a page ahead of the reader, top to bottom, three at a time; clips wait for them */
export function ahead(root: Element) {
  if (thin()) return; const all = [...root.querySelectorAll('img')].filter((i) => !i.complete || i.loading === 'lazy'), one = async () => { for (let i = all.shift(); i; i = all.shift()) { i.loading = 'eager'; if (!i.complete) await Promise.race([once(i, 'load'), once(i, 'error'), nap(5000)]); } };
  pics = Promise.all([one(), one(), one()]);
}
async function next(): Promise<void> {
  if (busy) return; busy = true;
  while (line.length) {
    if (document.documentElement.dataset.leaving) { await nap(250); continue; } // never during an opening
    await Promise.race([pics, nap(4000)]); if (!line.length) break;
    const v = line.shift()!, im = v.previousElementSibling as HTMLImageElement | null; if (im && !im.complete) await Promise.race([im.decode().catch(() => {}), nap(3000)]);
    if (!v.dataset.want || !v.isConnected) continue;
    v.src = v.dataset.src!; v.play().catch(() => {}); await Promise.race([once(v, 'canplaythrough'), once(v, 'error'), nap(6000)]);
  }
  busy = false;
}
export function want(v: HTMLVideoElement, on: boolean) {
  if (on === !!v.dataset.want) return;
  if (on) { v.dataset.want = '1'; if (v.src) v.play().catch(() => {}); else if (!thin()) { line.push(v); next(); } }
  else { delete v.dataset.want; v.pause(); const i = line.indexOf(v); if (i >= 0) line.splice(i, 1); }
}

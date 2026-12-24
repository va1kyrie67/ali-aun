'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import { Clip, REELS } from '@/lib/work';
import { reduced, watch } from '@/lib/motion';
/** An endless strip: drifts by itself, speeds up with the scroll, can be thrown by hand. Same on phones. Only clips on screen load and play. */
export default function Loop({ clips = REELS, back }: { clips?: Clip[]; back?: boolean }) {
  const box = useRef<HTMLDivElement>(null), [snd, setSnd] = useState<string | null>(null), hold = useRef(false); hold.current = !!snd;
  useEffect(() => {
    const el = box.current!, cards = [...el.children] as HTMLElement[], vids = cards.map((c) => c.querySelector('video')!), still = reduced(); if (still) el.dataset.still = '';
    let x = 0, v = 0, on = false, gap = 0, total = 1, W = 1, ws: number[] = [], at: number[] = [], drag = false, lx = 0, moved = 0, hover = false, ly = scrollY, n = 0; const live = vids.map(() => false);
    const size = () => { gap = innerWidth < 768 ? 12 : 24; W = innerWidth; let a = 0; ws = cards.map((c) => c.offsetWidth); at = ws.map((w) => { const l = a; a += w + gap; return l; }); total = a; };
    const set = (i: number, want: boolean) => { if (live[i] === want) return; live[i] = want; const m = vids[i]; if (want) { if (!m.src) m.src = m.dataset.src!; if (!still) m.play().catch(() => {}); } else { m.pause(); if (!m.muted) { m.muted = true; setSnd(null); } } };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    const off = watch(el, (o) => { on = o; ly = scrollY; if (!o) vids.forEach((_, i) => set(i, false)); }, '0px');
    const dn = (e: PointerEvent) => { drag = true; moved = 0; lx = e.clientX; }, mv = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); v = -d; x -= d; }, up = () => { drag = false; };
    const ck = (e: MouseEvent) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } };
    const en = (e: PointerEvent) => { hover = e.pointerType === 'mouse'; }, le = () => { hover = false; };
    el.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', ck, true); el.addEventListener('pointerenter', en); el.addEventListener('pointerleave', le);
    const tick = (_: number, dt: number) => {
      if (!on || still) return; const f = Math.min(3, dt / 16.7), sy = scrollY - ly; ly = scrollY;
      const dir = back ? -1 : 1, base = dir * (hold.current ? 0 : hover ? 0.35 : W < 768 ? 0.75 : 1.15);
      if (!drag) { const push = Math.max(-26, Math.min(26, sy * 0.45)) * dir; v += (base + push - v) * (Math.abs(push) > Math.abs(v) ? 0.18 : 0.06) * f; x += v * f; }
      x = ((x % total) + total) % total; const check = n++ % 6 === 0;
      for (let i = 0; i < cards.length; i++) { let p = at[i] - x; if (p < -ws[i] - gap) p += total; cards[i].style.transform = `translate3d(${p}px,0,0)`; if (check) set(i, p < W - 8 && p > -ws[i] + 8); }
    };
    if (still) vids.forEach((m) => (m.src = m.dataset.src!)); gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); ro.disconnect(); el.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', ck, true); el.removeEventListener('pointerenter', en); el.removeEventListener('pointerleave', le); };
  }, [back]);
  const flip = (id: string) => { const on = snd !== id; box.current!.querySelectorAll('video').forEach((m) => { m.muted = !(on && m.dataset.id === id); if (on && m.dataset.id === id) { m.currentTime = 0; m.play().catch(() => {}); } }); setSnd(on ? id : null); };
  return (
    <div ref={box} className="loop">{clips.map((r) => (
      <button key={r.id} className="reel" data-tall={r.tall || undefined} data-on={snd === r.id || undefined} data-cursor={snd === r.id ? 'Mute' : 'Sound'} aria-label={`${r.by}: ${r.name}. ${snd === r.id ? 'Mute' : 'Play with sound'}`} onClick={() => flip(r.id)}>
        <video data-id={r.id} data-src={`/reels/${r.id}.mp4`} poster={`/reels/${r.id}.webp`} muted loop playsInline preload="none" draggable={false} /></button>))}</div>
  );
}
export function Reels() {
  return <section className="reels"><div className="reels-h"><H lines={['CUT BY {AI.}', 'DIRECTED BY ME.']} x={[0, 0.9]} /><p className="m dim">Brand, animated<br />and real edits.</p></div><Loop /></section>;
}

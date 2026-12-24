'use client';
import { RefObject, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import { Clip, REELS } from '@/lib/work';
import { blur } from '@/lib/blur';
import { ahead, want } from '@/lib/clips';
import { apart, reduced, sc, useGlide, watch } from '@/lib/motion';
/** one clip at a time may speak */
export function useSound(box: RefObject<HTMLElement | null>) {
  const [snd, setSnd] = useState<string | null>(null);
  const flip = (id: string) => { const on = snd !== id; box.current!.querySelectorAll('video').forEach((m) => { m.muted = !(on && m.dataset.id === id); if (on && m.dataset.id === id) { if (!m.src) m.src = m.dataset.src!; m.currentTime = 0; m.play().catch(() => {}); } }); setSnd(on ? id : null); };
  return { snd, flip, hush: (m: HTMLVideoElement) => { if (!m.muted) { m.muted = true; setSnd(null); } } };
}
/** The still is the first frame of the clip, so the switch to video cannot be seen. A tiny blurred copy is there from the first moment. */
export const Reel = ({ r, on, flip }: { r: Clip; on: boolean; flip: (id: string) => void }) => (
  <button className="reel" data-tall={r.tall || undefined} data-on={on || undefined} data-cursor={on ? 'Mute' : 'Sound'} aria-label={`${r.by}: ${r.name}. ${on ? 'Mute' : 'Play with sound'}`} onClick={() => flip(r.id)} style={blur(`/reels/${r.id}`)}>
    <img src={`/reels/${r.id}.webp`} alt="" loading="lazy" decoding="async" draggable={false} /><video data-id={r.id} data-src={`/reels/${r.id}.mp4`} onPlaying={(e) => { e.currentTarget.dataset.live = ''; }} muted loop playsInline preload="none" draggable={false} /></button>
);
/** An endless strip: drifts by itself, speeds up with the scroll, can be thrown by hand. Same on phones. Only clips on screen load and play. */
export default function Loop({ clips = REELS }: { clips?: Clip[] }) {
  const box = useRef<HTMLDivElement>(null), { snd, flip, hush } = useSound(box), hold = useRef(false), quiet = useRef(hush); hold.current = !!snd; quiet.current = hush;
  useEffect(() => {
    const el = box.current!, cards = [...el.children] as HTMLElement[], vids = cards.map((c) => c.querySelector('video')!), still = reduced(); if (still) { el.dataset.still = ''; return; }
    let x = 0, v = 0, on = false, gap = 0, total = 1, ws: number[] = [], at: number[] = [], drag = false, lx = 0, moved = 0, hover = false, ly = sc.y, n = 0;
    const size = () => { gap = innerWidth < 768 ? 12 : 24; let a = 0; ws = cards.map((c) => c.offsetWidth); at = ws.map((w) => { const l = a; a += w + gap; return l; }); total = a; };
    const set = (m: HTMLVideoElement, yes: boolean) => { want(m, yes); if (!yes) quiet.current(m); };
    const ro = new ResizeObserver(size); ro.observe(el); size(); let got = false; const pre = watch(el, (o) => { if (o && !got) { got = true; ahead(el); } }, '1600px');
    const off = watch(el, (o) => { on = o; ly = sc.y; if (!o) vids.forEach((m) => set(m, false)); }, '0px');
    const dn = (e: PointerEvent) => { drag = true; moved = 0; lx = e.clientX; }, mv = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); v = -d; x -= d; }, up = () => { drag = false; };
    const ck = (e: MouseEvent) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } };
    const en = (e: PointerEvent) => { hover = e.pointerType === 'mouse'; }, le = () => { hover = false; };
    el.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', ck, true); el.addEventListener('pointerenter', en); el.addEventListener('pointerleave', le);
    const tick = (_: number, dt: number) => {
      if (!on) return; const f = Math.min(3, dt / 16.7), sy = sc.y - ly, W = sc.vw; ly = sc.y;
      const base = hold.current ? 0 : hover ? 0.35 : W < 768 ? 0.75 : 1.15;
      if (!drag) { const push = Math.max(-22, Math.min(22, sy * 0.4)); v += (base + push - v) * (Math.abs(push) > Math.abs(v) ? 0.14 : 0.06) * f; x += v * f; }
      x = ((x % total) + total) % total; const check = n++ % 6 === 0;
      for (let i = 0; i < cards.length; i++) { let p = at[i] - x; if (p < -ws[i] - gap) p += total; cards[i].style.transform = `translate3d(${p}px,0,0)`; if (check) set(vids[i], p < W - 8 && p > -ws[i] + 8); }
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); pre(); vids.forEach((m) => want(m, false)); ro.disconnect(); el.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', ck, true); el.removeEventListener('pointerenter', en); el.removeEventListener('pointerleave', le); };
  }, []);
  return <div ref={box} className="loop">{clips.map((r) => <Reel key={r.id} r={r} on={snd === r.id} flip={flip} />)}</div>;
}
export function Reels() {
  const top = useRef<HTMLDivElement>(null); useGlide(top, (el) => apart(el, [0, 0.45]));
  return <section className="reels"><div ref={top} className="reels-h"><H lines={['CUT BY {AI.}', 'DIRECTED BY ME.']} x={[0, 0.9]} /><p className="m dim">Brand, animated<br />and real edits.</p></div><Loop /></section>;
}

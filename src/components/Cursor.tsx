'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { sc as page } from '@/lib/motion';
const P = 'M0 0H5A5 5 0 0 1 10 5A5 5 0 0 1 5 10A5 5 0 0 1 0 5Z', SX = [-1, 1, 1, -1], SY = [-1, -1, 1, 1];
/** The petal mark is the pointer. It spins as it travels, its petals fly out to frame a button, and bloom around a word. */
export default function Cursor() {
  const box = useRef<HTMLDivElement>(null), txt = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = box.current!, root = document.documentElement, ps = [...el.querySelectorAll('svg')] as SVGSVGElement[]; root.classList.add('has-cursor');
    let x = -100, y = -100, cx = x, cy = y, rot = 0, spin = 0, bloom = 0, snap: Element | null = null, lab = '', seen = page.y, dirty = 0; const q = ps.map(() => ({ x: -100, y: -100, s: 0.8 }));
    const look = (t: Element | null) => {
      lab = t?.closest('[data-cursor]')?.getAttribute('data-cursor') ?? ''; const b = lab ? null : t?.closest('a,button') ?? null, r = b?.getBoundingClientRect(); snap = r && r.width < 340 && r.height < 110 ? b : null;
      if (lab && txt.current!.textContent !== lab) { txt.current!.textContent = lab; tw = txt.current!.offsetWidth; } el.toggleAttribute('data-label', !!lab);
    };
    const move = (e: PointerEvent) => { if (cx < -50) { cx = e.clientX; cy = e.clientY; q.forEach((k) => { k.x = cx; k.y = cy; }); } spin += (Math.abs(e.clientX - x) + Math.abs(e.clientY - y)) * (e.clientX < x ? -0.12 : 0.12); x = e.clientX; y = e.clientY; el.style.opacity = '1'; look(e.target as Element); };
    const out = () => { el.style.opacity = '0'; }, stale = () => { dirty = 20; }; addEventListener('page-open', stale);
    let tw = 0; const px = (n: number) => Math.round(n * devicePixelRatio) / devicePixelRatio; // whole device pixels keep the word sharp
    let dn = 1; const down = () => { dn = 0.72; }, up = () => { dn = 1; };
    const tick = () => {
      if (x < -50) return; const f = gsap.ticker.deltaRatio(), k = 1 - Math.pow(0.42, f), e = 1 - Math.pow(0.72, f);
      if (page.y !== seen) { seen = page.y; dirty = Math.max(dirty, 8); } if (dirty > 0 && --dirty % 8 === 0) look(document.elementFromPoint(x, y)); // the page moved under a still pointer
      cx += (x - cx) * k; cy += (y - cy) * k; spin *= Math.pow(0.86, f); if (snap || lab) { spin = 0; rot += (Math.round(rot / 90) * 90 - rot) * e; } else { rot += spin * 0.5 * f; if (Math.abs(spin) < 0.6) rot += (Math.round(rot / 90) * 90 - rot) * 0.1 * f; }
      bloom += ((lab ? 1 : 0) - bloom) * e; const r = snap?.getBoundingClientRect(), a = (rot * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), sc = (0.85 + bloom * 2.25) * dn, half = 5.25 * sc;
      ps.forEach((s, i) => {
        let tx: number, ty: number, ts = sc, ro = i * 90 + rot;
        if (r && snap!.isConnected) { ts = 0.8 * dn; ro = i * 90; tx = SX[i] < 0 ? r.left - 1 : r.right + 1; ty = SY[i] < 0 ? r.top - 1 : r.bottom + 1; } else { tx = cx + (SX[i] * co - SY[i] * si) * half; ty = cy + (SX[i] * si + SY[i] * co) * half; }
        const m = q[i], g = r ? e : 1 - Math.pow(0.3, f); m.x += (tx - m.x) * g; m.y += (ty - m.y) * g; m.s += (ts - m.s) * e; s.style.transform = `translate3d(${m.x - 18}px,${m.y - 18}px,0) rotate(${ro}deg) scale(${m.s / 3.6})`;
      });
      const ox = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, oy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4; // the word sits in the middle of the petals, also while they travel
      txt.current!.style.transform = `translate(${bloom > 0.98 ? px(ox - tw / 2) : ox - tw / 2}px,${bloom > 0.98 ? px(oy - 13) : oy - 13}px) scale(${bloom > 0.98 ? 1 : bloom})`;
    };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', down); addEventListener('pointerup', up); document.addEventListener('pointerleave', out); gsap.ticker.add(tick);
    return () => { removeEventListener('page-open', stale); removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); document.removeEventListener('pointerleave', out); gsap.ticker.remove(tick); root.classList.remove('has-cursor'); };
  }, []);
  return <div ref={box} className="cur" aria-hidden>{SX.map((_, i) => <svg key={i} viewBox="0 0 10 10"><path d={P} fill={i % 2 ? '#fff' : '#d4ff00'} stroke="#0d0d0d" strokeWidth=".7" /></svg>)}<span ref={txt} /></div>;
}

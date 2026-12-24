'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import { MODES, rng, word } from '@/lib/pixel';
import { apart, boxOf, reduced, track, useGlide, watch } from '@/lib/motion';
type Bit = { x: number; y: number; s: number; fx: number; fy: number; fs: number; tx: number; ty: number; ts: number; c: number; r: number; d: number; vx: number; vy: number; free: number; lime: boolean; on: boolean; a: number };
const HOLD = 4.6;
/** The word does what it says: TEST is scanned, BUILD is laid brick by brick, AUTOMATE rolls in on a line, CREATE bursts out. Then the pointer can wreck it. */
export default function Modes() {
  const cv = useRef<HTMLCanvasElement>(null), [i, setI] = useState(0), want = useRef(0), sec = useRef<HTMLElement>(null), bar = useRef<HTMLUListElement>(null); want.current = i;
  useGlide(sec, (el) => apart(el, [0.25, 0.95]), 'enter');
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, dpr = Math.min(1.5, devicePixelRatio), R = rng(5), still = reduced(), sets = MODES.map((m) => word(m.w, m.at)), n = Math.max(...sets.map((s) => s.cells.length));
    const bits: Bit[] = Array.from({ length: n }, () => ({ x: 0, y: 0, s: 0, fx: 0, fy: 0, fs: 0, tx: 0, ty: 0, ts: 0, c: 0, r: 0, d: 0, vx: 0, vy: 0, free: 0, lime: false, on: false, a: 0 }));
    let w = 0, h = 0, now = -1, t0 = 0, vis = false, mx = -1e4, my = -1e4, ox = mx, oy = my, cols = 1; const un = track(c), off = watch(c, (v) => (vis = v), '0px');
    const aim = (k: number, t: number, jump: boolean) => {
      const { cells, cols: cc } = sets[k], s = Math.min(w / cc, (h * 0.86) / 14), left = (w - cc * s) / 2, top = (h - 14 * s) / 2, cx = w / 2, cy = h / 2; cols = cc; t0 = t; now = k;
      bits.forEach((b, j) => {
        const e = cells[j]; b.fx = b.x; b.fy = b.y; b.fs = b.s; b.free = 0; b.on = !!e;
        if (!e) { b.tx = b.x; b.ty = h + 40; b.ts = 0; b.d = R() * 0.3; return; }
        b.tx = left + e.x * s; b.ty = top + e.y * s; b.ts = s; b.c = e.x; b.r = e.y; b.lime = e.lime;
        if (k === 0) { b.d = (e.x / cc) * 0.55 + R() * 0.12; if (!b.fs) { b.fx = b.tx; b.fy = -s * 3; } }
        if (k === 1) { b.d = ((13 - e.y) / 13) * 0.95 + (e.x / cc) * 0.1; b.fx = b.tx + (e.y % 2 ? 1 : -1) * w * 0.5; b.fy = b.ty; b.fs = s; }
        if (k === 2) { b.d = Math.floor((e.x / cc) * 8) * 0.13; b.fx = b.tx + w * 1.05; b.fy = b.ty; b.fs = s; }
        if (k === 3) { b.d = (Math.hypot(b.tx - cx, b.ty - cy) / cx) * 0.5; b.fx = cx; b.fy = cy; b.fs = 0; }
        if (jump) { b.x = b.tx; b.y = b.ty; b.s = s; b.d = -9; }
      });
    };
    const mv = (e: PointerEvent) => { const b = boxOf(c)!; mx = e.clientX - c.offsetLeft; my = e.clientY + scrollY - b.top; }, lv = () => { mx = my = -1e4; };
    addEventListener('pointermove', mv, { passive: true }); document.addEventListener('pointerleave', lv);
    const tick = (t: number) => {
      if (!vis || !bar.current) return;
      if (c.clientWidth !== w || c.clientHeight !== h) { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; now = -1; }
      if (now !== want.current) aim(want.current, t, still); const el = t - t0;
      const dx = mx - ox, dy = my - oy, sp = ox < -1e3 || mx < -1e3 ? 0 : Math.min(50, Math.hypot(dx, dy)); ox = mx; oy = my;
      const scan = now === 0 && !still ? ((el - 1.1) / 1.5) * (cols + 10) : -99;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      for (const b of bits) {
        const k = Math.min(1, Math.max(0, (el - b.d) / 0.62));
        if (k < 1) { const e = 1 - Math.pow(1 - k, 4), arc = now === 3 ? Math.sin(k * Math.PI) * 0.25 : 0; b.x = b.fx + (b.tx - b.fx) * e - arc * (b.ty - h / 2); b.y = b.fy + (b.ty - b.fy) * e + arc * (b.tx - w / 2) * 0.4; b.s = b.fs + (b.ts - b.fs) * e; b.vx = b.vy = 0; b.a = 0; }
        else if (b.on) {
          if (sp > 2 && b.free < t && Math.hypot(b.x + b.s / 2 - mx, b.y + b.s / 2 - my) < Math.max(38, b.s * 2.4)) { b.free = t + 0.7 + Math.random() * 0.8; b.vx = dx * 0.32 + (Math.random() - 0.5) * 7; b.vy = dy * 0.25 - 4 - Math.random() * 6; }
          if (b.free > t) { b.vy += 0.5; b.x += b.vx; b.y += b.vy; b.a += b.vx * 0.02; if (b.y > h - b.s) { b.y = h - b.s; b.vy *= -0.4; b.vx *= 0.8; } if (b.x < 0 || b.x > w - b.s) { b.vx *= -0.6; b.x = Math.min(w - b.s, Math.max(0, b.x)); } }
          else { b.vx = (b.vx + (b.tx - b.x) * 0.035) * 0.8; b.vy = (b.vy + (b.ty - b.y) * 0.035) * 0.8; b.x += b.vx; b.y += b.vy; b.a *= 0.85; if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) < 0.4) { b.x = b.tx; b.y = b.ty; b.a = 0; b.vx = b.vy = 0; } }
        }
        if (b.s < 0.3) continue; const lit = b.lime !== (Math.abs(b.c - scan) < 2.2); g.fillStyle = lit ? '#d4ff00' : '#f4f4f0';
        if (Math.abs(b.a) > 0.01) { g.save(); g.translate(b.x + b.s / 2, b.y + b.s / 2); g.rotate(b.a); g.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); g.restore(); } else g.fillRect(b.x, b.y, b.s + 0.5, b.s + 0.5);
      }
      if (scan > -4 && scan < cols + 4) { const s = Math.min(w / cols, (h * 0.86) / 14); g.fillStyle = '#d4ff00'; g.fillRect((w - cols * s) / 2 + scan * s, (h - 15 * s) / 2, 3, 15 * s); }
      const li = bar.current!.children[now] as HTMLElement; li.style.setProperty('--p', String(still ? 1 : Math.min(1, el / HOLD)));
      if (!still && el > HOLD) setI((want.current + 1) % MODES.length);
    };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); un(); removeEventListener('pointermove', mv); document.removeEventListener('pointerleave', lv); };
  }, []);
  return (
    <section ref={sec} id="about" className="modes">
      <div className="modes-t"><div><p className="tag" data-reveal=""><span>Who am I</span></p><H lines={['ONE MIND.', 'FOUR {MODES.}']} x={[0, 0.9]} /></div><p className="modes-l" key={i} aria-live="off">{MODES[i].line}</p></div>
      <canvas ref={cv} role="img" aria-label={`I ${MODES[i].w.toLowerCase()}`} />
      <ul ref={bar}>{MODES.map((m, k) => <li key={m.w} data-on={k === i || undefined}><button aria-pressed={k === i} onClick={() => setI(k)}>{m.w[0] + m.w.slice(1).toLowerCase()}</button></li>)}</ul>
    </section>
  );
}

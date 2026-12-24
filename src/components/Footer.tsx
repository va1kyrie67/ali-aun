'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import { Arrow } from './Bits';
import { useShell } from './Shell';
import { CONTACT } from '@/lib/work';
import { WORDMARK, COLS, ROWS, rng } from '@/lib/pixel';
import { apart, reduced, useGlide, watch } from '@/lib/motion';
/** The name arrives as a heap of blocks, builds itself, and can be knocked over again. */
function Heap() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, dpr = Math.min(1.5, devicePixelRatio), R = rng(11), still = reduced();
    const col = new Array(COLS + 1).fill(0); const b = WORDMARK.map((k) => { const h = Math.floor(R() * COLS); return { ...k, hx: h, hy: col[h]++, px: 0, py: 0, vx: 0, vy: 0, a: 0, va: 0, free: 0, wait: R() * 0.9 }; });
    let on = false, up = still, t0 = 0, w = 0, h = 0, s = 1, mx = -1e4, my = -1e4, ox = 0, oy = 0, sp = 0; const off = watch(c, (v) => (on = v), '0px'), off2 = (() => { const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio > 0.55 && !up) { up = true; t0 = gsap.ticker.time; } if (!e.isIntersecting && !still) { up = false; place(); } }, { threshold: [0, 0.55] }); io.observe(c); return () => io.disconnect(); })();
    const place = () => { for (const k of b) { k.vx = k.vy = k.va = k.free = 0; if (up) { k.px = k.x * s; k.py = h - (ROWS - k.y) * s; k.a = 0; } else { k.px = k.hx * s; k.py = h - (k.hy + 1) * s; k.a = 0; } } };
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const lv = () => { mx = my = -1e4; }; addEventListener('pointermove', mv, { passive: true }); document.addEventListener('pointerleave', lv);
    const tick = (t: number) => {
      if (!on) return; if (c.clientWidth !== w || c.clientHeight !== h) { w = c.clientWidth; h = c.clientHeight; s = w / COLS; c.width = w * dpr; c.height = h * dpr; place(); }
      const dx = mx - ox, dy = my - oy; sp = ox < -1e3 || mx < -1e3 ? 0 : Math.min(60, Math.hypot(dx, dy)); ox = mx; oy = my; const rad = s * 7;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      for (const k of b) {
        const tx = k.x * s, ty = h - (ROWS - k.y) * s;
        if (up && t - t0 > k.wait) {
          const d = Math.hypot(k.px - mx, k.py - my);
          if (sp > 3 && d < rad && !still) { k.free = t + 0.9 + (k.wait * 0.8); k.vx = dx * 0.35 + (Math.random() - 0.5) * 6; k.vy = dy * 0.3 - 5 - Math.random() * 7; k.va = (Math.random() - 0.5) * 0.4; }
          if (k.free > t) { k.vy += 0.55; k.px += k.vx; k.py += k.vy; k.a += k.va; if (k.py > h - s) { k.py = h - s; k.vy *= -0.42; k.vx *= 0.8; k.va *= 0.6; } if (k.px < 0 || k.px > w - s) { k.vx *= -0.6; k.px = Math.min(w - s, Math.max(0, k.px)); } }
          else { k.vx = (k.vx + (tx - k.px) * 0.03) * 0.8; k.vy = (k.vy + (ty - k.py) * 0.03) * 0.8; k.px += k.vx; k.py += k.vy; k.a *= 0.86; if (Math.abs(tx - k.px) + Math.abs(ty - k.py) < 0.3) { k.px = tx; k.py = ty; k.a = 0; k.vx = k.vy = 0; } }
        }
        g.fillStyle = k.lime ? '#d4ff00' : '#f4f4f0'; if (k.a) { g.save(); g.translate(k.px + s / 2, k.py + s / 2); g.rotate(k.a); g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } else g.fillRect(k.px, k.py, s + 0.5, s + 0.5);
      }
    };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); off2(); removeEventListener('pointermove', mv); document.removeEventListener('pointerleave', lv); };
  }, []);
  return <canvas ref={cv} className="heap" role="img" aria-label="Ali Aun" />;
}
export default function Footer() {
  const { to } = useShell(), [ok, setOk] = useState(false), sec = useRef<HTMLElement>(null);
  useGlide(sec, (el) => apart(el, [0.2, 0.95]), 'enter');
  const copy = async () => { try { await navigator.clipboard.writeText(CONTACT.email); setOk(true); setTimeout(() => setOk(false), 1800); } catch { location.href = `mailto:${CONTACT.email}`; } };
  return (
    <footer ref={sec} id="contact" className="foot">
      <div className="foot-t"><H lines={['GOT SOMETHING', 'TO {BREAK?}']} x={[0, 1.2]} />
        <div className="foot-l"><button className="mail" onClick={copy} data-cursor={ok ? 'Copied' : 'Copy'}>{CONTACT.email}</button><span className="m" role="status">{ok ? 'Copied' : ''}</span>
          <p><a className="btn" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn<i><Arrow /></i></a><a className="btn" href={CONTACT.github} target="_blank" rel="noreferrer">GitHub<i><Arrow /></i></a></p></div></div>
      <Heap />
      <div className="foot-b m"><span>© 2026 Ali Aun</span><span className="hint">Go on, knock it over.</span><button onClick={() => to(0)}>Back to top</button></div>
    </footer>
  );
}

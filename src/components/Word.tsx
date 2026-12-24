'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { WORDMARK, COLS, ROWS } from '@/lib/pixel';
import { reduced, watch } from '@/lib/motion';
/** Hero wordmark. Blocks part around the cursor and settle back; light drifts across them. */
export default function Word() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, dpr = Math.min(1.5, devicePixelRatio), b = WORDMARK.map((k) => ({ ...k, dx: 0, dy: 0, vx: 0, vy: 0 }));
    const tex = new Image(); tex.src = '/wordtex.webp'; let on = true, mx = -1e4, my = -1e4; const off = watch(c, (v) => (on = v));
    const mv = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    addEventListener('pointermove', mv, { passive: true });
    let odd = false, rx = -1e4, ry = -1e4;
    const tick = (t: number) => {
      if (!on) return; odd = !odd; const still = mx === rx && my === ry; rx = mx; ry = my; if (odd && still) return; // the drift is slow: half rate is plenty
      const w = c.clientWidth, h = c.clientHeight, pad = h / 6; if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const s = w / COLS, sy = (h - pad * 2) / ROWS, rad = s * 9;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
      for (const k of b) {
        const x = k.x * s, y = pad + k.y * sy, ax = x + k.dx - mx, ay = y + k.dy - my, d = Math.hypot(ax, ay);
        if (d < rad && d > 0.1) { const f = (1 - d / rad) * s * 0.16; k.vx += (ax / d) * f; k.vy += (ay / d) * f; }
        k.vx = (k.vx - k.dx * 0.045) * 0.86; k.vy = (k.vy - k.dy * 0.045) * 0.86; k.dx += k.vx; k.dy += k.vy;
        g.fillStyle = k.lime ? '#d4ff00' : '#fff'; g.fillRect(x + k.dx, y + k.dy, s + 0.6, sy + 0.6);
      }
      if (tex.complete && tex.naturalWidth) { g.globalCompositeOperation = 'source-atop'; const o = reduced() ? 0 : (t * 26) % (w * 2); g.drawImage(tex, -o, 0, w, h); g.save(); g.translate(2 * w - o, 0); g.scale(-1, 1); g.drawImage(tex, 0, 0, w, h); g.restore(); g.drawImage(tex, 2 * w - o, 0, w, h); }
    };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); removeEventListener('pointermove', mv); };
  }, []);
  return <canvas ref={cv} className="hero-word" aria-hidden />;
}

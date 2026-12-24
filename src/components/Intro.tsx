'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WORDMARK, COLS, ROWS, DOOR, rng, smooth, clamp } from '@/lib/pixel';
import { reduced } from '@/lib/motion';
const ready = () => { document.documentElement.dataset.ready = '1'; dispatchEvent(new Event('site-ready')); };
/** Blocks build the name, then we fly through the lime A into the site. Once per session. */
export default function Intro() {
  const cv = useRef<HTMLCanvasElement>(null), [gone, setGone] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.ready || sessionStorage.getItem('intro') || reduced() || location.pathname !== '/') { ready(); setGone(true); return; }
    const c = cv.current!, g = c.getContext('2d')!, dpr = Math.min(2, devicePixelRatio), R = rng(2);
    const parts = WORDMARK.map((k) => ({ ...k, d: (k.x / COLS) * 0.3 + R() * 0.32, fx: (R() - 0.5) * 1.1, fy: (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.7) }));
    document.documentElement.style.overflow = 'hidden'; const o = { a: 0, z: 0 }; let told = false;
    const end = () => { if (!told) { told = true; ready(); } sessionStorage.setItem('intro', '1'); document.documentElement.style.overflow = ''; setGone(true); };
    const draw = () => {
      const W = (c.width = innerWidth * dpr), H = (c.height = innerHeight * dpr), s = (W * (innerWidth < 768 ? 0.88 : 0.52)) / COLS, ox = (W - s * COLS) / 2, oy = (H - s * ROWS) / 2;
      const dx = ox + ((DOOR.x0 + DOOR.x1) / 2) * s, dy = oy + ((DOOR.y0 + DOOR.y1) / 2) * s, far = Math.max(W / ((DOOR.x1 - DOOR.x0 - 6) * s), H / ((DOOR.y1 - DOOR.y0 - 2) * s)) * 1.25, z = Math.pow(far, o.z);
      const cx = dx + (W / 2 - dx) * o.z, cy = dy + (H / 2 - dy) * o.z;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#080808'; g.fillRect(0, 0, W, H); g.setTransform(z, 0, 0, z, cx - dx * z, cy - dy * z);
      if (o.z > 0) { const k = smooth(o.z, 0, 0.35), w = (DOOR.x1 - DOOR.x0) * s * k; g.clearRect(dx - w / 2, oy + DOOR.y0 * s, w, (DOOR.y1 - DOOR.y0) * s); }
      for (const p of parts) { const t = clamp((o.a - p.d) / 0.38), e = 1 - Math.pow(1 - t, 4); if (!t) continue; g.fillStyle = p.lime ? '#d4ff00' : '#fff'; const q = s * e; g.fillRect(ox + p.x * s + p.fx * W * 0.4 * (1 - e) + (s - q) / 2, oy + p.y * s + p.fy * H * 0.5 * (1 - e) + (s - q) / 2, q + 0.6, q + 0.6); }
    };
    const tl = gsap.timeline({ onUpdate: draw, onComplete: end }).to(o, { a: 1, duration: 1.15, ease: 'none' }).to(o, { z: 1, duration: 1.05, ease: 'power3.inOut', onUpdate() { if (o.z > 0.55 && !told) { told = true; ready(); } } }, '+=0.12');
    const skip = () => tl.timeScale(5); addEventListener('pointerdown', skip); addEventListener('keydown', skip); addEventListener('wheel', skip, { passive: true });
    return () => { tl.kill(); document.documentElement.style.overflow = ''; removeEventListener('pointerdown', skip); removeEventListener('keydown', skip); removeEventListener('wheel', skip); };
  }, []);
  return gone ? null : <canvas ref={cv} className="intro" aria-hidden />;
}

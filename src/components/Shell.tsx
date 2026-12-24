'use client';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { reduced } from '@/lib/motion';
import { WORK } from '@/lib/work';
import Cursor from './Cursor';
import Nav from './Nav';

type From = { img?: string; el?: Element | null; x?: number; y?: number };
type Api = { go: (href: string, from?: From) => void; to: (t: string | number) => void };
const Ctx = createContext<Api>({ go: () => {}, to: () => {} });
export const useShell = () => useContext(Ctx);
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

export default function Shell({ children }: { children: ReactNode }) {
  const router = useRouter(), path = usePathname();
  const lenis = useRef<Lenis | null>(null), cv = useRef<HTMLCanvasElement>(null), shot = useRef<HTMLDivElement>(null);
  const busy = useRef(false), arrived = useRef<(() => void) | null>(null), homeY = useRef(0);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    if (reduced()) return;
    const l = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
    lenis.current = l; (window as unknown as { lenis: Lenis }).lenis = l;
    const t = (s: number) => l.raf(s * 1000);
    gsap.ticker.add(t); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(t); l.destroy(); lenis.current = null; };
  }, []);

  // have the likely next pages ready before they are asked for
  useEffect(() => { ['/', ...WORK.map((w) => `/work/${w.slug}`)].filter((h) => h !== path).forEach((h) => router.prefetch(h)); }, [path, router]);

  const jump = (y: number) => { lenis.current?.resize(); if (lenis.current) lenis.current.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };

  useEffect(() => {
    if (arrived.current) { arrived.current(); arrived.current = null; }
    else if (!busy.current) {
      const id = location.hash.slice(1), el = id ? document.getElementById(id) : null;
      requestAnimationFrame(() => jump(el ? el.getBoundingClientRect().top + scrollY : path === '/' ? homeY.current : 0));
    }
  }, [path]);

  // one observer drives every text and image reveal
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const start = () => {
      io?.disconnect();
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
      document.querySelectorAll('[data-reveal]:not(.in)').forEach((n) => io!.observe(n));
    };
    if (path !== '/') document.documentElement.dataset.ready = '1'; // only home waits for the opening
    if (document.documentElement.dataset.ready) start();
    addEventListener('site-ready', start);
    return () => { removeEventListener('site-ready', start); io?.disconnect(); };
  }, [path]);

  const to = useCallback((t: string | number) => {
    if (lenis.current) lenis.current.scrollTo(t, { duration: 1.5, easing: (k) => 1 - Math.pow(1 - k, 4) });
    else if (typeof t === 'number') scrollTo(0, t); else document.querySelector(t)?.scrollIntoView();
  }, []);

  /** pixel wave. mode 'in' covers with black, 'out' uncovers, 'spark' is a lime front with nothing left behind */
  const wave = (mode: 'in' | 'out' | 'spark', x: number, y: number, dur: number) => new Promise<void>((done) => {
    const c = cv.current!, g = c.getContext('2d')!, W = (c.width = innerWidth), Hh = (c.height = innerHeight);
    const s = Math.max(26, Math.round(W / 34)), nx = Math.ceil(W / s), ny = Math.ceil(Hh / s), far = Math.hypot(Math.max(x, W - x), Math.max(y, Hh - y));
    const cells = Array.from({ length: nx * ny }, (_, i) => {
      const cx = (i % nx) * s, cy = Math.floor(i / nx) * s;
      return [cx, cy, (Math.hypot(cx - x, cy - y) / far) * 0.72 + Math.random() * 0.16] as const;
    });
    c.style.display = 'block';
    const o = { t: 0 };
    gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onUpdate() {
      g.clearRect(0, 0, W, Hh);
      for (const [cx, cy, d] of cells) {
        const k = o.t - d, front = k > 0 && k < 0.1;
        if (mode === 'spark') { if (front && (cx * 7 + cy * 13) % 5 < 2) { g.fillStyle = '#d4ff00'; g.fillRect(cx, cy, s, s); } continue; }
        const black = mode === 'in' ? k > 0 : k < 0.1;
        if (front) g.fillStyle = '#d4ff00'; else if (black) g.fillStyle = '#0a0a0a'; else continue;
        g.fillRect(cx, cy, s + 0.5, s + 0.5);
      }
    }, onComplete() { if (mode !== 'in') { g.clearRect(0, 0, W, Hh); c.style.display = 'none'; } done(); } });
  });

  const go = useCallback(async (href: string, from: From = {}) => {
    const url = new URL(href, location.href);
    if (busy.current) return;
    if (url.pathname === location.pathname) { to(url.hash || 0); return; }
    if (location.pathname === '/') homeY.current = scrollY;
    const land = async () => {
      const wait = new Promise<void>((r) => { arrived.current = r; });
      router.push(url.pathname, { scroll: false });
      await Promise.race([wait, new Promise((r) => setTimeout(r, 6000))]);
      await frame(); await frame();
      // on a slow connection the route can report in before its sections are mounted
      let el = url.hash ? document.querySelector(url.hash) : null;
      for (const t0 = performance.now(); url.hash && !el && performance.now() - t0 < 4000; el = document.querySelector(url.hash)) await frame();
      jump(url.pathname === '/' ? (el ? el.getBoundingClientRect().top + scrollY : 0) : 0);
      await frame();
    };
    if (reduced()) { busy.current = true; await land(); busy.current = false; return; }
    busy.current = true; lenis.current?.stop();
    document.documentElement.dataset.leaving = '1';
    const x = from.x ?? innerWidth / 2, y = from.y ?? innerHeight / 2;
    try {
      if (from.img && from.el) {
        const b = from.el.getBoundingClientRect(), d = shot.current!;
        d.style.backgroundImage = `url(${from.img})`;
        const cw = Math.max(innerWidth, innerHeight * 1.6), k = Math.max(b.width / cw, b.height / (cw / 1.6)); // cover the screen at 16:10, then only scale it
        gsap.set(d, { display: 'block', width: cw, height: cw / 1.6, x: b.left, y: b.top, scale: k, transformOrigin: '0 0' });
        const grow = gsap.to(d, { x: 0, y: 0, scale: 1, duration: 1.05, ease: 'expo.inOut' });
        await Promise.all([grow, wave('spark', b.left + b.width / 2, b.top + b.height / 2, 1.05)]);
        await land();
        dispatchEvent(new Event('page-open'));
        gsap.set(d, { display: 'none' });
      } else {
        await wave('in', x, y, 0.75); await land();
        dispatchEvent(new Event('page-open'));
        await wave('out', x, y, 0.75);
      }
    } finally {
      delete document.documentElement.dataset.leaving;
      if (cv.current) cv.current.style.display = 'none';
      lenis.current?.start(); lenis.current?.resize(); busy.current = false;
    }
  }, [router, to]);

  return (
    <Ctx.Provider value={{ go, to }}>
      <Nav />
      <main>{children}</main>
      <div ref={shot} className="shot" aria-hidden />
      <canvas ref={cv} className="wave" aria-hidden />
      <Cursor />
    </Ctx.Provider>
  );
}

'use client';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { beat, reduced } from '@/lib/motion';
import { WORK } from '@/lib/work';
import Cursor from './Cursor';
import Nav from './Nav';

type From = { img?: string; el?: Element | null; x?: number; y?: number };
type Api = { go: (href: string, from?: From) => void; to: (t: string | number) => void; warm: (src: string) => HTMLImageElement };
const Ctx = createContext<Api>({ go: () => {}, to: () => {}, warm: () => new Image() });
export const useShell = () => useContext(Ctx);
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const COLS = 9, FLY = 1000;

export default function Shell({ children }: { children: ReactNode }) {
  const router = useRouter(), path = usePathname();
  const lenis = useRef<Lenis | null>(null), shot = useRef<HTMLDivElement>(null), back = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), shut = useRef<HTMLDivElement>(null);
  const busy = useRef(false), arrived = useRef<(() => void) | null>(null), homeY = useRef(0), pics = useRef(new Map<string, HTMLImageElement>());

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const l = reduced() ? null : new Lenis({ lerp: 0.1, wheelMultiplier: 1 }), w = window as unknown as { lenis?: Lenis };
    if (l) { lenis.current = l; w.lenis = l; }
    // first in line every frame: move the page, then note where it is. Everything that follows the scroll runs after this.
    const t = (s: number) => { l?.raf(s * 1000); beat(); };
    gsap.ticker.add(t, false, true); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(t); l?.destroy(); lenis.current = null; delete w.lenis; };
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

  /** load and decode a cover before it is needed, so the opening never waits on it */
  const warm = useCallback((src: string) => {
    let im = pics.current.get(src);
    if (!im) { im = new Image(); im.alt = ''; im.src = src.replace('.webp', '-s.webp'); im.decode().catch(() => {}); pics.current.set(src, im); }
    return im;
  }, []);

  /** Columns close and open. Transform-only and run by the compositor, so page work underneath cannot make them stutter. */
  const shutter = async (open: boolean) => {
    const box = shut.current!; box.style.display = 'block'; const all: Animation[] = [];
    (['b', 'i'] as const).forEach((tag, layer) => box.querySelectorAll<HTMLElement>(tag).forEach((n, k) => {
      n.style.transformOrigin = open ? '50% 0' : '50% 100%';
      all.push(n.animate({ transform: open ? ['scaleY(1)', 'scaleY(0)'] : ['scaleY(0)', 'scaleY(1)'] }, { duration: 460, delay: k * 26 + (open ? 1 - layer : layer) * 80, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both' }));
    }));
    await Promise.all(all.map((a) => a.finished)); if (open) { box.style.display = 'none'; all.forEach((a) => a.cancel()); }
  };

  const go = useCallback(async (href: string, from: From = {}) => {
    const url = new URL(href, location.href);
    if (busy.current) return;
    if (url.pathname === location.pathname) { to(url.hash || 0); return; }
    if (location.pathname === '/') homeY.current = scrollY;
    const land = async () => {
      const wait = new Promise<void>((r) => { arrived.current = r; });
      router.push(url.pathname, { scroll: false });
      await Promise.race([wait, sleep(6000)]);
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
    try {
      if (from.img && from.el) {
        // One continuous flight from where the picture was to where it will sit. The browser's compositor plays it
        // from a precomputed path while the next page is built behind a dark sheet.
        const im = warm(from.img), d = shot.current!, b = back.current!; await Promise.race([im.decode().catch(() => {}), sleep(260)]);
        const a = from.el.getBoundingClientRect(), z = ghost.current!.getBoundingClientRect(), N = 40;
        d.replaceChildren(im); d.style.cssText = `display:block;width:${z.width}px;height:${z.height}px`; b.style.display = 'block';
        const path = Array.from({ length: N + 1 }, (_, i) => {
          const t = i / N, e = t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2, w = a.width * Math.pow(z.width / a.width, e) * (1 + 0.16 * Math.sin(Math.PI * e)), s = w / z.width;
          const cx = a.left + a.width / 2 + (z.left + z.width / 2 - a.left - a.width / 2) * e, cy = a.top + a.height / 2 + (z.top + z.height / 2 - a.top - a.height / 2) * e;
          return { transform: `translate(${cx - w / 2}px,${cy - (z.height * s) / 2}px) scale(${s})` };
        });
        const fly = d.animate(path, { duration: FLY, fill: 'both' }), dim = b.animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease-out', fill: 'both' });
        await dim.finished; await Promise.all([land(), sleep(FLY * 0.4)]);
        dispatchEvent(new Event('page-open'));
        const lift = b.animate({ opacity: [1, 0] }, { duration: 260, fill: 'both' }); await Promise.all([fly.finished, lift.finished]);
        await Promise.race([document.querySelector<HTMLImageElement>('.wp:not(.ghost) .wp-pic img')?.decode().catch(() => {}), sleep(700)]); await frame();
        d.style.display = b.style.display = 'none'; [fly, dim, lift].forEach((x) => x.cancel());
      } else {
        await shutter(false); await land(); dispatchEvent(new Event('page-open')); await sleep(60); await shutter(true);
      }
      dispatchEvent(new Event('page-settled'));
    } finally {
      delete document.documentElement.dataset.leaving; shot.current!.style.display = back.current!.style.display = shut.current!.style.display = 'none';
      lenis.current?.start(); lenis.current?.resize(); busy.current = false;
    }
  }, [router, to, warm]);

  return (
    <Ctx.Provider value={{ go, to, warm }}>
      <Nav />
      <main>{children}</main>
      <div className="wp-hero ghost" aria-hidden><div ref={ghost} className="wp-pic" /></div>
      <div ref={back} className="shot-b" aria-hidden /><div ref={shot} className="shot" aria-hidden />
      <div ref={shut} className="shut" aria-hidden>{(['b', 'i'] as const).map((T) => Array.from({ length: COLS }, (_, k) => <T key={T + k} style={{ left: `${(k / COLS) * 100}%`, width: `calc(${100 / COLS}% + 1px)` }} />))}</div>
      <Cursor />
    </Ctx.Provider>
  );
}

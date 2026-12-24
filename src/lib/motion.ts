'use client';
import { RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { clamp } from './pixel';
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The scroll position every moving part uses. Shell reads it once per frame, right after the smooth scroll has moved the page,
 *  so nothing trails the page by a frame and no part has to ask the browser for layout. */
export const sc = { y: 0, vh: 1, vw: 1 };
export const beat = () => { sc.y = window.scrollY; sc.vh = window.innerHeight; sc.vw = window.innerWidth; };
if (typeof window !== 'undefined') beat();
type Roll = { scrollTo: (y: number, o: object) => void };
export const roll = (y: number, glide = false) => { const l = (window as unknown as { lenis?: Roll }).lenis; if (l) l.scrollTo(y, glide ? { duration: 0.9 } : { immediate: true, force: true }); else window.scrollTo({ top: y, behavior: glide ? 'smooth' : 'auto' }); };

/** Section positions are measured when layout changes, never while scrolling, so a scroll frame costs no layout work. */
const boxes = new Map<Element, { top: number; h: number }>();
let ro: ResizeObserver | null = null;
const measure = () => boxes.forEach((b, el) => { const r = el.getBoundingClientRect(); b.top = r.top + window.scrollY; b.h = r.height; });
export function track(el: Element) {
  boxes.set(el, { top: 0, h: 1 }); if (!ro) { ro = new ResizeObserver(measure); ro.observe(document.body); addEventListener('resize', measure); } measure();
  return () => { boxes.delete(el); };
}
export const boxOf = (el: Element) => boxes.get(el);
/** enter: from first pixel visible until it reaches the top. sticky: while it is pinned. through: from first to last pixel. */
export type Phase = 'enter' | 'sticky' | 'through';
export const phase = (b: { top: number; h: number }, m: Phase) => { const top = b.top - sc.y; return clamp(m === 'sticky' ? -top / Math.max(1, b.h - sc.vh) : m === 'enter' ? (sc.vh - top) / Math.max(1, Math.min(sc.vh, b.h)) : (sc.vh - top) / (sc.vh + b.h)); };
export function useProgress(ref: RefObject<HTMLElement | null>, cb: (p: number) => void, mode: Phase = 'sticky') {
  const f = useRef(cb); f.current = cb;
  useEffect(() => {
    const el = ref.current; if (!el) return; const un = track(el); let last = -9;
    const tick = () => { const b = boxes.get(el); if (!b || !el.isConnected) return; const p = phase(b, mode); if (p !== last) { last = p; f.current(p); } };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); un(); };
  }, [ref, mode]);
}
export type Glide = { el: Element | null | undefined; from: Keyframe; to: Keyframe; at?: [number, number] };
const CLOCK = { sticky: 'contain', enter: 'entry', through: 'cover' } as const;
/** Moves things with the scroll. With a mouse the smooth scroll and the movement happen in the same frame. On touch screens the browser
 *  scrolls on its own thread, so there the movement is handed to that thread too (a view timeline) and cannot fall behind the finger. */
export function useGlide(ref: RefObject<HTMLElement | null>, make: (el: HTMLElement) => Glide[], mode: Phase = 'through') {
  const m = useRef(make); m.current = make;
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return;
    const VT = (window as unknown as { ViewTimeline?: new (o: object) => AnimationTimeline }).ViewTimeline, own = VT && matchMedia('(hover: none)').matches ? new VT({ subject: el, axis: 'block' }) : null;
    const set = m.current(el).filter((g) => g.el) as (Glide & { el: HTMLElement })[];
    if (own) {
      const run = set.map(({ el: n, from, to, at = [0, 1] }) => n.animate([from, to], { fill: 'both', easing: 'linear', timeline: own, rangeStart: `${CLOCK[mode]} ${at[0] * 100}%`, rangeEnd: `${CLOCK[mode]} ${at[1] * 100}%` } as KeyframeAnimationOptions));
      return () => run.forEach((x) => x.cancel());
    }
    // plain pixel positions, worked out when the window changes; writing those is the cheapest thing a frame can do
    const parts = set.map((g) => ({ g, n: g.el, at: g.at ?? [0, 1], a: [0, 0, 1, 1], b: [0, 0, 1, 1], own: 'translate' in g.from, last: -1, live: false }));
    const read = (n: HTMLElement, k: Keyframe, own: boolean) => {
      if (own) { n.style.translate = String(k.translate); const [x, y = 0] = getComputedStyle(n).translate.split(' ').map(parseFloat); return [x || 0, y || 0, 1, 1]; }
      n.style.transform = String(k.transform); const t = getComputedStyle(n).transform, q = t === 'none' ? new DOMMatrix() : new DOMMatrix(t); return [q.m41, q.m42, q.a, Number(k.opacity ?? 1)];
    };
    const fit = () => { parts.forEach((c) => { c.a = read(c.n, c.g.from, c.own); c.b = read(c.n, c.g.to, c.own); c.last = -1; }); last = -9; };
    const un = track(el); let last = -9, w = 0, h = 0;
    const tick = () => {
      const b = boxes.get(el); if (!b || !el.isConnected) return; if (sc.vw !== w || sc.vh !== h) { w = sc.vw; h = sc.vh; fit(); }
      const p = phase(b, mode); if (p === last) return; last = p;
      for (const c of parts) {
        const t = clamp((p - c.at[0]) / (c.at[1] - c.at[0])); if (t === c.last) continue; c.last = t; const [x, y, s, o] = c.a.map((v, i) => v + (c.b[i] - v) * t), live = t > 0 && t < 1, st = c.n.style;
        if (live !== c.live) { c.live = live; st.willChange = live ? 'transform' : ''; } // its own layer only while it moves
        if (c.own) st.translate = `${x}px ${y}px`; else { st.transform = s === 1 ? `translate3d(${x}px,${y}px,0)` : `translate3d(${x}px,${y}px,0) scale(${s})`; if (c.a[3] !== c.b[3]) st.opacity = String(o); }
      }
    };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); un(); };
  }, [ref, mode]);
}
/** headline lines slide in from opposite sides */
export const apart = (el: Element | null, at: [number, number] = [0, 1]): Glide[] => [...(el?.querySelectorAll('.ln') ?? [])].map((n, k) => ({ el: n, from: { transform: `translateX(${k % 2 ? -7 : 9}vw)` }, to: { transform: 'translateX(0)' }, at }));
/** true while the element is near the viewport; used to pause canvases */
export function watch(el: Element, on: (v: boolean) => void, margin = '120px') {
  const io = new IntersectionObserver((es) => on(es[es.length - 1].isIntersecting), { rootMargin: margin });
  io.observe(el); return () => io.disconnect();
}

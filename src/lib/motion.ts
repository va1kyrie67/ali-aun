'use client';
import { RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { clamp } from './pixel';
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Section positions are measured when layout changes, never while scrolling, so a scroll frame costs no layout work. */
const boxes = new Map<Element, { top: number; h: number }>();
let ro: ResizeObserver | null = null;
const measure = () => boxes.forEach((b, el) => { const r = el.getBoundingClientRect(); b.top = r.top + scrollY; b.h = r.height; });
export function track(el: Element) {
  boxes.set(el, { top: 0, h: 1 }); if (!ro) { ro = new ResizeObserver(measure); ro.observe(document.body); addEventListener('resize', measure); } measure();
  return () => { boxes.delete(el); };
}
export const boxOf = (el: Element) => boxes.get(el);
/** p for sticky wrappers (0 at pin start, 1 at pin end) or for an element passing through the viewport */
export function useProgress(ref: RefObject<HTMLElement | null>, cb: (p: number) => void, mode: 'sticky' | 'through' = 'sticky') {
  const f = useRef(cb); f.current = cb;
  useEffect(() => {
    const el = ref.current; if (!el) return; const un = track(el); let last = -9;
    const tick = () => {
      const b = boxes.get(el); if (!b) return; const top = b.top - scrollY, vh = innerHeight;
      const p = mode === 'sticky' ? clamp(-top / Math.max(1, b.h - vh)) : clamp((vh - top) / (vh + b.h));
      if (p !== last) { last = p; f.current(p); }
    };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); un(); };
  }, [ref, mode]);
}
/** true while the element is near the viewport; used to pause canvases */
export function watch(el: Element, on: (v: boolean) => void, margin = '120px') {
  const io = new IntersectionObserver((es) => on(es[es.length - 1].isIntersecting), { rootMargin: margin });
  io.observe(el); return () => io.disconnect();
}

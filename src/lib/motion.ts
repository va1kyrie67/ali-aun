'use client';
import { RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { clamp } from './pixel';
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** p for sticky wrappers (0 at pin start, 1 at pin end) or for an element passing through the viewport */
export function useProgress(ref: RefObject<HTMLElement | null>, cb: (p: number, visible: boolean) => void, mode: 'sticky' | 'through' = 'sticky') {
  const f = useRef(cb); f.current = cb;
  useEffect(() => {
    let last = -9;
    const tick = () => {
      const el = ref.current; if (!el) return;
      const b = el.getBoundingClientRect(), vh = innerHeight;
      const p = mode === 'sticky' ? clamp(-b.top / Math.max(1, b.height - vh)) : clamp((vh - b.top) / (vh + b.height));
      const vis = b.bottom > -80 && b.top < vh + 80;
      if (p !== last || vis) { last = p; f.current(p, vis); }
    };
    gsap.ticker.add(tick); return () => gsap.ticker.remove(tick);
  }, [ref, mode]);
}
/** true while the element is near the viewport; used to pause canvases */
export function watch(el: Element, on: (v: boolean) => void, margin = '120px') {
  const io = new IntersectionObserver(([e]) => on(e.isIntersecting), { rootMargin: margin });
  io.observe(el); return () => io.disconnect();
}

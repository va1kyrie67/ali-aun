'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
export default function Cursor() {
  const box = useRef<HTMLDivElement>(null), txt = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = box.current!, root = document.documentElement; root.classList.add('has-cursor');
    let x = -100, y = -100, cx = x, cy = y;
    const look = (t: Element | null) => {
      const lab = t?.closest('[data-cursor]')?.getAttribute('data-cursor') ?? '';
      el.dataset.mode = lab ? 'label' : t?.closest('a,button') ? 'link' : '';
      if (lab) txt.current!.textContent = lab;
    };
    // the page can change under a still pointer (page opening, scrolling)
    const id = setInterval(() => { if (x > -50) look(document.elementFromPoint(x, y)); }, 200);
    const move = (e: PointerEvent) => {
      if (cx < -50) { cx = e.clientX; cy = e.clientY; }
      x = e.clientX; y = e.clientY; el.style.opacity = '1';
      look(e.target as Element);
    };
    const out = () => { el.style.opacity = '0'; };
    const tick = () => { const k = 1 - Math.pow(0.76, gsap.ticker.deltaRatio()); cx += (x - cx) * k; cy += (y - cy) * k; el.style.transform = `translate3d(${cx}px,${cy}px,0)`; };
    addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', out); gsap.ticker.add(tick);
    return () => { clearInterval(id); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', out); gsap.ticker.remove(tick); root.classList.remove('has-cursor'); };
  }, []);
  return <div ref={box} className="cur" aria-hidden><i><span ref={txt} /></i></div>;
}

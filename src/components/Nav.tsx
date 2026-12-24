'use client';
import { useEffect, useRef, useState } from 'react';
import { useShell } from './Shell';
import { Petal } from './Bits';
const LINKS = [['Work', '/#work'], ['About', '/#about'], ['Contact', '/#contact']] as const;
export default function Nav() {
  const { go } = useShell(), [hide, setHide] = useState(false), slab = useRef<HTMLElement>(null), list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // comes back only after a deliberate scroll up, never from a small shift of the page
    let turn = scrollY, last = scrollY, down = true;
    const s = () => { const y = scrollY, d = y > last; if (y === last) return; if (d !== down) { down = d; turn = last; } last = y; if (y < 200) setHide(false); else if (down && y - turn > 24) setHide(true); else if (!down && turn - y > 90) setHide(false); };
    addEventListener('scroll', s, { passive: true }); return () => removeEventListener('scroll', s);
  }, []);
  const slide = (el: HTMLElement | null) => { const s = slab.current!; if (!el) { s.style.opacity = '0'; return; } s.style.cssText = `opacity:1;left:${el.offsetLeft}px;width:${el.offsetWidth}px`; };
  return (
    <header className="nav" data-hide={hide || undefined} onFocus={() => setHide(false)}>
      <a className="nav-mark" href="/" aria-label="Ali Aun, home" onClick={(e) => { e.preventDefault(); go('/', { x: e.clientX || undefined, y: e.clientY || undefined }); }}><Petal /></a>
      <nav ref={list} onPointerLeave={() => slide(null)} aria-label="Main">
        <i ref={slab} aria-hidden />
        {LINKS.map(([t, h]) => <a key={h} href={h} onPointerEnter={(e) => slide(e.currentTarget)} onClick={(e) => { e.preventDefault(); go(h, { x: e.clientX || undefined, y: e.clientY || undefined }); }}>{t}</a>)}
      </nav>
    </header>
  );
}

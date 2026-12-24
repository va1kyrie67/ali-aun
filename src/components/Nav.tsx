'use client';
import { useEffect, useRef, useState } from 'react';
import { useShell } from './Shell';
import { Petal } from './Bits';
const LINKS = [['Work', '/#work'], ['About', '/#about'], ['Contact', '/#contact']] as const;
export default function Nav() {
  const { go } = useShell(), [time, setTime] = useState(''), [hide, setHide] = useState(false), slab = useRef<HTMLElement>(null), list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' });
    const t = () => setTime(f.format(new Date())); t(); const id = setInterval(t, 10000);
    let last = scrollY; const s = () => { const y = scrollY; if (Math.abs(y - last) > 6) { setHide(y > last && y > 240); last = y; } };
    addEventListener('scroll', s, { passive: true });
    return () => { clearInterval(id); removeEventListener('scroll', s); };
  }, []);
  const slide = (el: HTMLElement | null) => { const s = slab.current!; if (!el) { s.style.opacity = '0'; return; } s.style.cssText = `opacity:1;left:${el.offsetLeft}px;width:${el.offsetWidth}px`; };
  return (
    <header className="nav" data-hide={hide || undefined} onFocus={() => setHide(false)}>
      <a className="nav-mark" href="/" aria-label="Ali Aun, home" onClick={(e) => { e.preventDefault(); go('/', { x: e.clientX || undefined, y: e.clientY || undefined }); }}><Petal /></a>
      <nav ref={list} onPointerLeave={() => slide(null)} aria-label="Main">
        <i ref={slab} aria-hidden />
        {LINKS.map(([t, h]) => <a key={h} href={h} onPointerEnter={(e) => slide(e.currentTarget)} onClick={(e) => { e.preventDefault(); go(h, { x: e.clientX || undefined, y: e.clientY || undefined }); }}>{t}</a>)}
      </nav>
      <span className="nav-time" suppressHydrationWarning>ISB {time || '--:--'}</span>
    </header>
  );
}

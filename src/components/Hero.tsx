'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import Word from './Word';
import { useShell } from './Shell';
import { reduced, sc, useGlide } from '@/lib/motion';
import { blur } from '@/lib/blur';
import { WORK, pic } from '@/lib/work';
const PICKS = [WORK[0], WORK[1], WORK[2]];
export default function Hero() {
  const root = useRef<HTMLElement>(null), me = useRef<HTMLDivElement>(null), bg = useRef<HTMLDivElement>(null), wd = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const { go } = useShell(), [i, setI] = useState(0), [rest, setRest] = useState(false), m = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  useEffect(() => { const f = () => setTimeout(() => setRest(true), 600); if (document.readyState === 'complete') f(); else addEventListener('load', f, { once: true }); return () => removeEventListener('load', f); }, []); // the other two previews wait until the page itself is in
  useEffect(() => {
    if (reduced()) return; const s = m.current;
    const mv = (e: PointerEvent) => { if (e.pointerType !== 'touch') { s.x = e.clientX / innerWidth - 0.5; s.y = e.clientY / innerHeight - 0.5; } };
    const tick = () => {
      if (sc.y > sc.vh || !bg.current) return; s.cx += (s.x - s.cx) * 0.06; s.cy += (s.y - s.cy) * 0.06;
      bg.current!.style.transform = `translate3d(${s.cx * 26}px,${s.cy * 14}px,0) scale(1.08)`;
      wd.current!.style.transform = `translate3d(${s.cx * 12}px,0,0)`;
      me.current!.style.transform = `translate3d(calc(-50% + ${s.cx * -22}px),${s.cy * -10}px,0)`;
    };
    addEventListener('pointermove', mv, { passive: true }); gsap.ticker.add(tick); return () => { removeEventListener('pointermove', mv); gsap.ticker.remove(tick); };
  }, []);
  useGlide(root, (el) => { // depth on scroll; the pointer uses `transform`, the scroll uses `translate`
    const at: [number, number] = [0.5, 1], go = (n: Element | null, x: string, y: string) => ({ el: n, from: { translate: '0px 0px' }, to: { translate: `${x} ${y}` }, at }), ln = el.querySelectorAll('.hero-h .ln');
    return [go(bg.current, '0px', '35vh'), go(wd.current, '0px', '22vh'), go(me.current, '0px', '10vh'), go(ln[0], '3vw', '0px'), go(ln[1], '10vw', '0px'), go(ln[2], '18vw', '0px')];
  });
  const pick = PICKS[i];
  return (
    <section ref={root} id="top" className="hero">
      <div ref={bg} className="hero-bg" /><div className="cols" aria-hidden><i /><i /><i /><i /></div>
      <div ref={wd} className="hero-wordwrap"><Word /></div>
      <div ref={me} className="hero-me"><img src="/me.webp" alt="Ali Aun" width={1400} height={1400} fetchPriority="high" /></div>
      <div className="hero-fade" />
      <p className="m hero-l">Engineering bold<br />systems across code,<br />quality &amp; content.</p>
      <div className="hero-h"><H as="h1" lines={['FROM CLEAN', 'CODE TO SHARP', '{CONTENT.}']} x={[0, 1.67, 0.65]} /></div>
      <div className="hero-card">
        <div className="hero-cap m"><span>{pick.title}<br /><b>{pick.tag.split(',')[0]}</b></span><span><button aria-label="Previous project" onClick={() => setI((i + 2) % 3)}>‹</button><button aria-label="Next project" onClick={() => setI((i + 1) % 3)}>›</button></span></div>
        <div ref={card} className="hero-pic" style={blur(pick.img)}><a href={`/work/${pick.slug}`} data-cursor="Open" aria-label={`Open ${pick.title}`} onClick={(e) => { e.preventDefault(); go(`/work/${pick.slug}`, { img: pick.img, el: card.current }); }}>
          {PICKS.map((w, k) => (k === 0 || rest) && <img key={w.slug} {...pic(w.img, '24vw')} alt="" data-on={k === i || undefined} />)}</a></div>
      </div>
    </section>
  );
}

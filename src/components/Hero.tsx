'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H from './H';
import Word from './Word';
import { Arrow } from './Bits';
import { useShell } from './Shell';
import { reduced, useProgress } from '@/lib/motion';
import { WORK, focus } from '@/lib/work';
const PICKS = [WORK[1], WORK[0], WORK[2]];
export default function Hero() {
  const root = useRef<HTMLElement>(null), me = useRef<HTMLDivElement>(null), bg = useRef<HTMLDivElement>(null), wd = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const { go } = useShell(), [i, setI] = useState(0), [now, setNow] = useState<[string, string]>(['', '']), m = useRef({ x: 0, y: 0, cx: 0, cy: 0, p: 0 });
  useEffect(() => {
    const d = new Date(), z = { timeZone: 'Asia/Karachi' } as const;
    setNow([new Intl.DateTimeFormat('en-GB', { ...z, weekday: 'long' }).format(d), `${new Intl.DateTimeFormat('en-GB', { ...z, hour: '2-digit', minute: '2-digit' }).format(d)} — ${new Intl.DateTimeFormat('en-GB', { ...z, day: '2-digit', month: 'short', year: 'numeric' }).format(d)}`]);
    if (reduced()) return; const s = m.current;
    const mv = (e: PointerEvent) => { if (e.pointerType !== 'touch') { s.x = e.clientX / innerWidth - 0.5; s.y = e.clientY / innerHeight - 0.5; } };
    const tick = () => {
      if (s.p >= 1) return; s.cx += (s.x - s.cx) * 0.06; s.cy += (s.y - s.cy) * 0.06; const v = s.p * innerHeight;
      bg.current!.style.transform = `translate3d(${s.cx * 26}px,${s.cy * 14 + v * 0.35}px,0) scale(1.08)`;
      wd.current!.style.transform = `translate3d(${s.cx * 12}px,${v * 0.22}px,0)`;
      me.current!.style.transform = `translate3d(calc(-50% + ${s.cx * -22}px),${s.cy * -10 + v * 0.1}px,0)`;
    };
    addEventListener('pointermove', mv, { passive: true }); gsap.ticker.add(tick); return () => { removeEventListener('pointermove', mv); gsap.ticker.remove(tick); };
  }, []);
  useProgress(root, () => { m.current.p = Math.min(1, Math.max(0, -root.current!.getBoundingClientRect().top / innerHeight)); }, 'through');
  const pick = PICKS[i];
  return (
    <section ref={root} id="top" className="hero">
      <div ref={bg} className="hero-bg" /><div className="cols" aria-hidden><i /><i /><i /><i /></div>
      <div ref={wd} className="hero-wordwrap"><Word /></div>
      <div ref={me} className="hero-me"><img src="/me.webp" alt="Ali Aun" width={1400} height={1400} fetchPriority="high" />
        <svg viewBox="0 0 900 900" aria-hidden><path d="M314 334C316 318 334 311 372 312 418 313 441 322 443 342 445 372 434 405 410 418 384 429 346 427 330 409 317 392 312 360 314 334ZM486 346C487 326 505 317 545 317 590 317 612 325 615 345 618 374 610 408 594 422 570 435 528 433 508 412 492 394 485 368 486 346Z" fill="#d4ff00" /></svg></div>
      <div className="hero-fade" />
      <p className="m hero-l">Engineering bold<br />systems across code,<br />quality &amp; content.</p>
      <p className="m hero-r"><b>{now[0] || '\u00a0'}</b><br />{now[1] || '\u00a0'}</p>
      <div className="hero-h"><H as="h1" lines={['FROM CLEAN', 'CODE TO SHARP', '{CONTENT.}']} x={[0, 1.67, 0.65]} /></div>
      <div className="hero-foot"><span><em>©</em> Ali Aun — 2026</span><a className="btn" href="/#contact" onClick={(e) => { e.preventDefault(); go('/#contact'); }}>Let’s talk<i><Arrow /></i></a></div>
      <div className="hero-card">
        <div className="hero-cap m"><span>{pick.title}<br /><b>{pick.tag.split(',')[0]}</b></span><span><button aria-label="Previous project" onClick={() => setI((i + 2) % 3)}>‹</button><button aria-label="Next project" onClick={() => setI((i + 1) % 3)}>›</button></span></div>
        <div ref={card} className="hero-pic"><a href={`/work/${pick.slug}`} data-cursor="Open" aria-label={`Open ${pick.title}`} onClick={(e) => { e.preventDefault(); go(`/work/${pick.slug}`, { img: pick.img, el: card.current }); }}>
          {PICKS.map((w, k) => <img key={w.slug} src={w.img} alt="" style={{ objectPosition: focus(w.img) }} data-on={k === i || undefined} />)}</a></div>
      </div>
    </section>
  );
}

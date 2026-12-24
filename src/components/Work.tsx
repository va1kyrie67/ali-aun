'use client';
import { useEffect, useRef, useState } from 'react';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import { useShell } from './Shell';
import { WORK, pic } from '@/lib/work';
import { blur } from '@/lib/blur';
import { apart, useGlide, watch } from '@/lib/motion';
/** Rows never change size, so nothing moves under the pointer. One screen shows whichever row is active. */
export default function Work() {
  const { go, warm } = useShell(), [on, setOn] = useState(0), wait = useRef<ReturnType<typeof setTimeout>>(undefined), scr = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => watch(body.current!, (v) => { if (v) setNear(true); }, '1200px'), []); // the moving icons are not needed before that
  useGlide(top, (el) => apart(el, [0, 0.45]));
  useGlide(body, (el) => [{ el: el.querySelector('.screen'), from: { transform: 'translateY(140px)' }, to: { transform: 'translateY(0)' }, at: [0.1, 0.95] }, ...[...el.querySelectorAll('.row')].map((r, i) => ({ el: r, from: { transform: `translateX(${12 + i * 7}vw)` }, to: { transform: 'translateX(0)' }, at: [0.05 + i * 0.05, 0.62 + i * 0.08] as [number, number] }))], 'enter');
  const pick = (i: number) => { clearTimeout(wait.current); wait.current = setTimeout(() => setOn(i), 70); }; // ignore rows the pointer only flies over
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => { const t = setTimeout(() => { if (innerWidth > 767 && scrollY > 200) warm(WORK[on].img); }, 60); return () => clearTimeout(t); }, [on, warm]);
  return (
    <section id="work" className="work"><div className="work-me" aria-hidden /><div className="cols" aria-hidden><i /><i /><i /><i /></div>
      <div ref={top} className="work-h"><H lines={['LESS TALK.', 'MORE {SHIPPED.}']} x={[0, 1.2]} /><p className="m">Five things I do,<br />shown not told.</p></div>
      <div ref={body} className="work-b">
        <div className="screen" aria-hidden><p className="m">{WORK[on].tag}</p>
          <div ref={scr} className="screen-in" data-cursor="Open" onClick={() => go(`/work/${WORK[on].slug}`, { img: WORK[on].img, el: scr.current })}>{WORK.map((w, i) => <span key={w.slug} data-on={i === on || undefined} style={blur(w.img)}><img {...pic(w.img, '36vw')} alt="" loading="lazy" /></span>)}</div></div>
        <div className="rows">
          {WORK.map((w, i) => (
            <a key={w.slug} href={`/work/${w.slug}`} className="row" data-on={on === i || undefined} data-cursor="Open" onPointerEnter={(e) => { if (e.pointerType !== 'touch') pick(i); }} onFocus={() => pick(i)}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); clearTimeout(wait.current); setOn(i); go(`/work/${w.slug}`, { img: w.img, el: innerWidth > 767 ? scr.current : e.currentTarget.querySelector('.row-pic') }); }}>
              <i className="row-ic" style={near ? { backgroundImage: `url(/icons/${w.model}.webp)` } : undefined} /><span className="row-t h"><span className="sr">{w.title}</span><span aria-hidden><Glyphs t={w.title} /></span></span>
              <span className="row-pic" style={blur(w.img)}><img {...pic(w.img, '92vw')} alt="" loading="lazy" /></span><span className="row-go"><Arrow /></span>
            </a>))}
        </div>
      </div>
    </section>
  );
}

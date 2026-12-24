'use client';
import { useEffect, useRef, useState } from 'react';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import { useShell } from './Shell';
import { WORK, pic } from '@/lib/work';
/** Rows never change size, so nothing moves under the pointer. One screen shows whichever row is active. */
export default function Work() {
  const { go } = useShell(), [on, setOn] = useState(0), wait = useRef<ReturnType<typeof setTimeout>>(undefined), scr = useRef<HTMLDivElement>(null);
  const pick = (i: number) => { clearTimeout(wait.current); wait.current = setTimeout(() => setOn(i), 70); }; // ignore rows the pointer only flies over
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => { const t = setTimeout(() => { if (innerWidth > 767 && scrollY > 200) { const im = new Image(); im.src = WORK[on].img; im.decode().catch(() => {}); } }, 180); return () => clearTimeout(t); }, [on]);
  return (
    <section id="work" className="work"><div className="work-me" aria-hidden /><div className="cols" aria-hidden><i /><i /><i /><i /></div>
      <div className="work-h"><H lines={['LESS TALK.', 'MORE {SHIPPED.}']} x={[0, 1.2]} /><p className="m">Five things I do,<br />shown not told.</p></div>
      <div className="work-b">
        <div className="screen" aria-hidden><p className="m">{WORK[on].tag}</p>
          <div ref={scr} className="screen-in" data-cursor="Open" onClick={() => go(`/work/${WORK[on].slug}`, { img: WORK[on].img, el: scr.current })}>{WORK.map((w, i) => <span key={w.slug} data-on={i === on || undefined}><img {...pic(w.img, '36vw')} alt="" loading="lazy" /></span>)}</div></div>
        <div className="rows">
          {WORK.map((w, i) => (
            <a key={w.slug} href={`/work/${w.slug}`} className="row" data-on={on === i || undefined} data-cursor="Open" onPointerEnter={(e) => { if (e.pointerType !== 'touch') pick(i); }} onFocus={() => pick(i)}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); clearTimeout(wait.current); setOn(i); go(`/work/${w.slug}`, { img: w.img, el: innerWidth > 767 ? scr.current : e.currentTarget.querySelector('.row-pic') }); }}>
              <i className="row-ic" style={{ backgroundImage: `url(/icons/${w.model}.webp)` }} /><span className="row-t h"><span className="sr">{w.title}</span><span aria-hidden><Glyphs t={w.title} /></span></span>
              <span className="row-pic"><img {...pic(w.img, '92vw')} alt="" loading="lazy" /></span><span className="row-go"><Arrow /></span>
            </a>))}
        </div>
      </div>
    </section>
  );
}

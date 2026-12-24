'use client';
import { useEffect, useRef, useState } from 'react';
import H, { Glyphs } from './H';
import { More, Shelf, Stack, Strip } from './Sections';
import { useShell } from './Shell';
import { ROUNDS, WORK, pic } from '@/lib/work';
import { blur } from '@/lib/blur';
import { ahead } from '@/lib/clips';
import { apart, reduced, useGlide, useProgress } from '@/lib/motion';

function Flow() {
  const root = useRef<HTMLElement>(null), S = ['Idea', 'Copy', 'Design', 'Schedule', 'Publish', 'Slack'];
  useProgress(root, (p) => { const v = reduced() ? 1 : Math.min(1, Math.max(0, (p - 0.22) / 0.42)); root.current!.style.setProperty('--p', String(v)); root.current!.querySelectorAll('.flow li').forEach((n, i) => n.toggleAttribute('data-on', v * 5 >= i - 0.02)); }, 'through');
  useGlide(root, (el) => apart(el, [0, 0.4]));
  return (
    <section ref={root} className="flow-s"><H lines={['MADE. TIMED.', '{POSTED.}']} x={[0, 1.4]} />
      <ol className="flow m">{S.map((s) => <li key={s}><i />{s}</li>)}</ol>
      <div className="rounds"><p className="big h"><span className="sr">24 posts a day</span><span aria-hidden>24</span><span className="m" aria-hidden>posts a day,<br />three brands</span></p>
        <ul>{ROUNDS.map((r) => <li key={r.t} data-reveal=""><b className="m">{r.t}</b><span>{r.who}</span><span className="dots" aria-label={`${r.n} posts`}>{Array.from({ length: r.n }, (_, k) => <i key={k} />)}</span></li>)}</ul></div>
    </section>
  );
}
export default function WorkPage({ slug }: { slug: string }) {
  const w = WORK.find((x) => x.slug === slug)!, { go } = useShell(), hero = useRef<HTMLElement>(null), [live, setLive] = useState(false);
  useEffect(() => {
    // the flying picture lands exactly on this one; text comes in with it and the icon pops up once nothing is moving
    const h = hero.current!, open = () => h.classList.add('open'), ready = () => { setLive(true); if (h.parentElement) ahead(h.parentElement); }, coming = !!document.documentElement.dataset.leaving;
    if (coming) { addEventListener('page-open', open); addEventListener('page-settled', ready); }
    const t = setTimeout(open, coming ? 2500 : 60), u = setTimeout(ready, coming ? 3500 : 700);
    return () => { removeEventListener('page-open', open); removeEventListener('page-settled', ready); clearTimeout(t); clearTimeout(u); };
  }, []);
  const plain = w.items.filter((it) => !it.mails && !it.skins && !it.pics);
  return (
    <div className="wp">
      <section ref={hero} className="wp-hero"><div className="cols" aria-hidden><i /><i /><i /><i /></div>
        <div className="wp-pic" style={blur(w.img)}><img {...pic(w.img, '(max-width:767px) 92vw, 50vw')} alt="" fetchPriority="high" /></div><i className={live ? 'wp-model on' : 'wp-model'} style={{ backgroundImage: `url(/icons/${w.model}-l.webp)` }} aria-hidden />
        <div className="wp-t"><h1 className="h"><span className="sr">{w.title}</span>{w.lines.map((l, k) => <span key={l} aria-hidden className="ln" style={{ '--x': k * 0.7, '--i': k } as React.CSSProperties}><span className="li"><Glyphs t={l} /></span></span>)}</h1><p>{w.line}</p></div>
        <a className="wp-x" href="/#work" onClick={(e) => { e.preventDefault(); go('/#work'); }}>Close<i aria-hidden>×</i></a>
      </section>
      {w.extra === 'flow' && <Flow />}
      {w.strips?.map((s) => <Strip key={s.lines[0]} s={s} />)}
      {w.items.filter((it) => !plain.includes(it)).map((it) => <Shelf key={it.name} it={it} />)}
      {plain.length > 0 && <Stack items={plain} />}
      <More slug={slug} />
    </div>
  );
}

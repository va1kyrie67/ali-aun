'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import { Reel } from './Reels';
import { useShell } from './Shell';
import { REELS, ROUNDS, WORK, Item, focus } from '@/lib/work';
import { model, stage } from '@/lib/models';
import { reduced, useProgress, watch } from '@/lib/motion';

function Model({ n }: { n: (typeof WORK)[number]['model'] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const st = stage(cv.current!, { fov: 28 }), g = model(n); st.scene.add(g); let on = true, mx = 0, my = 0; const off = watch(cv.current!, (v) => (on = v)), still = reduced();
    const mv = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }; addEventListener('pointermove', mv, { passive: true });
    st.cam.position.set(0, 0.2, 8.2); st.cam.lookAt(0, 0.1, 0);
    const tick = (t: number) => { if (!on) return; const s = still ? 0 : 1; g.rotation.y += (Math.sin(t * 0.6) * 0.35 * s + mx * 1.4 - 0.2 - g.rotation.y) * 0.07; g.rotation.x += (0.12 + my * 0.7 - g.rotation.x) * 0.07; g.position.y = Math.sin(t) * 0.08 * s; st.draw(); };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); removeEventListener('pointermove', mv); st.free(); };
  }, [n]);
  return <canvas ref={cv} className="wp-model" aria-hidden />;
}
function Flow() {
  const root = useRef<HTMLElement>(null), S = ['Idea', 'Copy', 'Design', 'Schedule', 'Publish', 'Slack'];
  useProgress(root, (p) => { const v = reduced() ? 1 : Math.min(1, Math.max(0, (p - 0.22) / 0.42)); root.current!.style.setProperty('--p', String(v)); root.current!.querySelectorAll('.flow li').forEach((n, i) => n.toggleAttribute('data-on', v * 5 >= i - 0.02)); }, 'through');
  return (
    <section ref={root} className="flow-s"><H lines={['MADE. TIMED.', '{POSTED.}']} x={[0, 1.4]} />
      <ol className="flow m">{S.map((s) => <li key={s}><i />{s}</li>)}</ol>
      <div className="rounds"><p className="big h"><span className="sr">24 posts a day</span><span aria-hidden>24</span><span className="m" aria-hidden>posts a day,<br />three brands</span></p>
        <ul>{ROUNDS.map((r) => <li key={r.t} data-reveal=""><b className="m">{r.t}</b><span>{r.who}</span><span className="dots" aria-label={`${r.n} posts`}>{Array.from({ length: r.n }, (_, k) => <i key={k} />)}</span></li>)}</ul></div>
    </section>
  );
}
function Piece({ it, i }: { it: Item; i: number }) {
  const root = useRef<HTMLElement>(null), im = useRef<HTMLImageElement>(null);
  const zoom = /watchdog|outreach|slack/.test(it.img) ? 1.3 : 1; // workflow captures carry a logo in the corner
  useProgress(root, (p, v) => { if (v && !reduced()) im.current!.style.transform = `translate3d(0,${(p - 0.5) * -8}%,0) scale(${zoom})`; }, 'through');
  return (
    <article ref={root} className="piece" data-flip={i % 2 ? '' : undefined}>
      <div className="piece-pic" data-reveal=""><img ref={im} src={it.img} alt={`${it.name} preview`} loading="lazy" /></div>
      <div className="piece-t"><H as="h3" lines={[it.name]} /><p>{it.line}</p><p className="m dim">{it.tags.join(' / ')}</p>{it.links.length > 0 && <p className="piece-l">{it.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label}<i><Arrow /></i></a>)}</p>}</div>
    </article>
  );
}
export default function WorkPage({ slug }: { slug: string }) {
  const i = WORK.findIndex((w) => w.slug === slug), w = WORK[i], n = WORK[(i + 1) % WORK.length], { go } = useShell();
  const pic = useRef<HTMLDivElement>(null), hero = useRef<HTMLElement>(null), nx = useRef<HTMLElement>(null), npic = useRef<HTMLDivElement>(null), armed = useRef(false), left = useRef(false);
  useEffect(() => {
    // arrives full screen (matching the transition), then settles into its frame
    const h = hero.current!, open = () => h.classList.add('open');
    if (document.documentElement.dataset.leaving) { addEventListener('page-open', open); const t = setTimeout(open, 2500); return () => { removeEventListener('page-open', open); clearTimeout(t); }; }
    const t = setTimeout(open, 60); return () => clearTimeout(t);
  }, []);
  const next = () => { if (left.current) return; left.current = true; go(`/work/${n.slug}`, { img: n.img, el: npic.current }); setTimeout(() => (left.current = false), 3000); };
  useProgress(nx, (p) => { if (reduced()) return; nx.current!.style.setProperty('--p', String(p)); if (p > 0.02 && p < 0.6) armed.current = true; if (p > 0.985 && armed.current) { armed.current = false; next(); } });
  return (
    <div className="wp">
      <section ref={hero} className="wp-hero"><div className="cols" aria-hidden><i /><i /><i /><i /></div>
        <div ref={pic} className="wp-pic"><img src={w.img} alt="" style={{ objectPosition: focus(w.img) }} /></div><Model n={w.model} />
        <div className="wp-t"><h1 className="h"><span className="sr">{w.title}</span>{w.lines.map((l, k) => <span key={l} aria-hidden className="ln" style={{ '--x': k * 0.7, '--i': k } as React.CSSProperties}><span className="li"><Glyphs t={l} /></span></span>)}</h1><p>{w.line}</p></div>
        <a className="wp-x" href="/#work" onClick={(e) => { e.preventDefault(); go('/#work', { x: e.clientX || undefined, y: e.clientY || undefined }); }}>Close<i aria-hidden>×</i></a>
      </section>
      {w.extra === 'flow' && <Flow />}
      {w.extra === 'reels' && <section className="wp-reels">{REELS.map((r) => <Reel key={r.id} {...r} />)}</section>}
      <section className="pieces">{w.items.map((it, k) => <Piece key={it.name} it={it} i={k} />)}</section>
      <section ref={nx} className="next"><a href={`/work/${n.slug}`} data-cursor="Next" onClick={(e) => { e.preventDefault(); next(); }}>
        <div ref={npic} className="next-pic"><img src={n.img} alt="" style={{ objectPosition: focus(n.img) }} /></div><span className="m">Keep scrolling</span><span className="h"><span className="sr">Next: {n.title}</span><span aria-hidden><Glyphs t={n.title} /></span></span><i className="next-bar" aria-hidden /></a></section>
    </div>
  );
}

'use client';
import { ReactNode, useEffect, useRef } from 'react';
import gsap from 'gsap';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import Loop from './Reels';
import { useShell } from './Shell';
import { Item, Link, Strip as StripT, WORK, pic } from '@/lib/work';
import { boxOf, reduced, track, useProgress, watch } from '@/lib/motion';
import { clamp } from '@/lib/pixel';

export const Links = ({ l }: { l: Link[] }) => l.length ? <p className="piece-l">{l.map((x) => <a key={x.href} className="btn" href={x.href} target="_blank" rel="noreferrer">{x.label}<i><Arrow /></i></a>)}</p> : null;
const Top = ({ lines, line, tags, links }: { lines: string[]; line: string; tags?: string[]; links: Link[] }) => (
  <div className="shelf-t"><H lines={lines} x={[0, 0.9]} /><div className="shelf-r"><p>{line}</p>{tags && <p className="m dim">{tags.join(' / ')}</p>}<Links l={links} /></div></div>
);
const RATIO: Record<string, number> = { 'ceo-letter': 3090, 'ceo-run': 3090, 'ceo-shifts': 2476, 'ceo-years': 2746, 'mix-discover': 1440, 'mix-invoice': 976, 'mix-lonres': 2850, 'mix-nevon': 1786, 'mix-puzzroo': 1276, 'mix-reset': 1320, 'pd-curve': 2690, 'pd-order': 2692, 'pd-spotlight': 3172, 'pd-staples': 2848, 'pd-welcome': 3150, 'pd-work': 3150, 'sa-checkin': 1500, 'sa-near': 1864, 'sa-savings': 2068, 'sa-seasonal': 2128, 'sa-tomorrow': 1532, 'sa-tuneup': 1970, 'sig-activate': 2650, 'sig-broken': 2946, 'sig-habit': 2460, 'sig-iphone': 2406, 'sig-studio': 2396, 'sig-welcome': 2664 };
/** One client's emails at reading size. Neighbouring columns travel in opposite directions while the wall passes. */
function Wall({ it }: { it: Item }) {
  const root = useRef<HTMLDivElement>(null), over = useRef<number[]>([]), cols = it.mails!, k = Math.min(...cols.map((c) => c.reduce((a, m) => a + RATIO[m] / 960, 0))) * 0.84;
  useEffect(() => { const el = root.current!, set = () => { over.current = [...el.children].map((c) => Math.max(0, (c as HTMLElement).offsetHeight - el.offsetHeight)); }; const ro = new ResizeObserver(set); ro.observe(el); return () => ro.disconnect(); }, []);
  useProgress(root, (p) => { if (reduced() || innerWidth < 768) return; const q = clamp((p - 0.12) / 0.76); [...root.current!.children].forEach((c, i) => { (c as HTMLElement).style.transform = `translate3d(0,${-(over.current[i] ?? 0) * (i % 2 ? 1 - q : q)}px,0)`; }); }, 'through');
  return <div ref={root} className="wall" style={{ '--n': cols.length, '--k': k } as React.CSSProperties}>{cols.map((c) => <div key={c[0]} className="wall-c">{c.map((m) => <img key={m} src={`/mail/${m}.webp`} width={960} height={RATIO[m]} alt={`${it.name.toLowerCase()} email`} loading="lazy" decoding="async" draggable={false} />)}</div>)}</div>;
}
/** The same page in black and in light. The edge follows the pointer, or the scroll when there is none. */
function Skin({ k, big }: { k: string; big?: boolean }) {
  const root = useRef<HTMLDivElement>(null), d = useRef<HTMLDivElement>(null), im = useRef<HTMLImageElement>(null), bar = useRef<HTMLElement>(null), s = useRef({ x: 0.5, w: 0.5, hand: false }), sizes = big ? '94vw' : '(max-width:767px) 92vw, 47vw';
  useProgress(root, (p) => { if (!s.current.hand) s.current.w = clamp(1.15 - (p - 0.2) * 1.7, 0.08, 0.92); }, 'through');
  useEffect(() => {
    const el = root.current!, st = s.current, un = track(el); let on = false, last = -1; const off = watch(el, (v) => (on = v), '0px');
    const mv = (e: PointerEvent) => { st.hand = true; st.w = clamp((e.clientX - el.getBoundingClientRect().left) / boxW()); }, out = (e: PointerEvent) => { if (e.pointerType !== 'touch') { st.w = 0.5; } }, boxW = () => el.clientWidth || 1;
    let w = boxW(); const ro = new ResizeObserver(() => { w = boxW(); last = -1; }); ro.observe(el);
    const tick = () => { if (!on || !boxOf(el)) return; st.x += (st.w - st.x) * (reduced() ? 1 : 0.14); const x = Math.round(st.x * w * 2) / 2; if (x === last) return; last = x; d.current!.style.transform = `translate3d(${x - w}px,0,0)`; im.current!.style.transform = `translate3d(${w - x}px,0,0)`; bar.current!.style.transform = `translate3d(${x}px,0,0)`; };
    el.addEventListener('pointermove', mv, { passive: true }); el.addEventListener('pointerleave', out); gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); un(); ro.disconnect(); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); };
  }, []);
  return <div ref={root} className="skin"><img {...pic(`/work/light-${k}.webp`, sizes)} alt="Priority Plus in light" loading="lazy" draggable={false} /><div ref={d} className="skin-d"><img ref={im} {...pic(`/work/dark-${k}.webp`, sizes)} alt="Priority Plus in black" loading="lazy" draggable={false} /></div><i ref={bar} aria-hidden />{big && <><span className="m">Black</span><span className="m">Light</span></>}</div>;
}
function Frame({ src, big }: { src: string; big?: boolean }) {
  const root = useRef<HTMLDivElement>(null), im = useRef<HTMLImageElement>(null);
  useProgress(root, (p) => { if (!reduced()) im.current!.style.transform = `translate3d(0,${(p - 0.5) * -5}%,0) scale(1.06)`; }, 'through');
  return <div ref={root} className="frame"><img ref={im} {...pic(src, big ? '94vw' : '(max-width:767px) 92vw, 47vw')} alt="My previous portfolio" loading="lazy" /></div>;
}
export function Shelf({ it }: { it: Item }) {
  let body: ReactNode = null;
  if (it.mails) body = <Wall it={it} />;
  if (it.skins) body = <><Skin k={it.skins[0]} big /><div className="duo">{it.skins.slice(1).map((k) => <Skin key={k} k={k} />)}</div></>;
  if (it.pics) body = <><Frame src={it.pics[0]} big /><div className="duo">{it.pics.slice(1).map((s) => <Frame key={s} src={s} />)}</div></>;
  return <section className="shelf"><Top lines={it.lines ?? [it.name]} line={it.line} tags={it.tags} links={it.links} />{body}</section>;
}
export const Strip = ({ s }: { s: StripT }) => <section className="strip"><Top lines={s.lines} line={s.line} links={s.links} /><Loop clips={s.clips} back={s.back} /></section>;
/** The end of a page: the other four, opened only by a click. */
export function More({ slug }: { slug: string }) {
  const { go, warm } = useShell();
  return (
    <section className="more"><H lines={['MORE {WORK.}']} /><ul>{WORK.filter((w) => w.slug !== slug).map((w) => (
      <li key={w.slug}><a href={`/work/${w.slug}`} data-cursor="Open" onPointerEnter={() => warm(w.img)} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(`/work/${w.slug}`, { img: w.img, el: e.currentTarget.querySelector('.more-pic') }); }}>
        <span className="more-pic"><img {...pic(w.img, '(max-width:767px) 46vw, 24vw')} alt="" loading="lazy" /></span><span className="more-t"><span className="h"><span className="sr">{w.title}</span><span aria-hidden><Glyphs t={w.title} /></span></span><Arrow /></span></a></li>))}</ul></section>
  );
}

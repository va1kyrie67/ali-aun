'use client';
import { CSSProperties, ReactNode, RefObject, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import { Reel, useSound } from './Reels';
import { useShell } from './Shell';
import { Item, Link, Strip as StripT, WORK, pic } from '@/lib/work';
import { blur } from '@/lib/blur';
import { want } from '@/lib/clips';
import { apart, boxOf, phase, reduced, roll, track, useGlide, watch } from '@/lib/motion';
import { clamp } from '@/lib/pixel';

export const Links = ({ l }: { l: Link[] }) => l.length ? <p className="piece-l">{l.map((x) => <a key={x.href} className="btn" href={x.href} target="_blank" rel="noreferrer">{x.label}<i><Arrow /></i></a>)}</p> : null;

/** Every section of every work page: one screen, a title, one row of equal cards. The page holds still while the row goes by. */
function Row({ lines, line, tags, links, ar, box, children }: { lines: string[]; line: string; tags?: string[]; links: Link[]; ar: number; box?: RefObject<HTMLDivElement | null>; children: ReactNode[] }) {
  const root = useRef<HTMLElement>(null), mine = useRef<HTMLDivElement>(null), row = box ?? mine, bar = useRef<HTMLElement>(null);
  useGlide(root, () => [{ el: row.current, from: { transform: 'translateX(0)' }, to: { transform: 'translateX(calc(var(--go)*-1))' }, at: [0.03, 0.97] }, { el: bar.current, from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' }, at: [0.03, 0.97] }], 'sticky');
  useGlide(root, (el) => [...apart(el, [0.25, 1]), ...[...row.current!.children].slice(0, 7).map((c, i) => ({ el: c, from: { transform: `translateY(${70 + i * 55}px)` }, to: { transform: 'translateY(0)' }, at: [0.35, 1] as [number, number] }))], 'enter');
  useEffect(() => {
    // pulling the row sideways moves the page by the same amount, so the two can never disagree
    const el = row.current!, sec = root.current!; if (reduced()) return; let on = false, x0 = 0, y0 = 0, lx = 0, v = 0, moved = 0, a = 0, z = 0;
    const dn = (e: PointerEvent) => { a = sec.getBoundingClientRect().top + scrollY; z = a + sec.offsetHeight - innerHeight; on = !e.button && z - a > 4; moved = v = 0; x0 = lx = e.clientX; y0 = scrollY; };
    const mv = (e: PointerEvent) => { if (!on) return; moved = Math.max(moved, Math.abs(e.clientX - x0)); if (moved < 6) return; v = v * 0.6 + (lx - e.clientX) * 0.4; lx = e.clientX; roll(clamp(y0 + x0 - e.clientX, Math.min(a, y0), Math.max(z, y0))); };
    const up = () => { if (on && moved > 8 && Math.abs(v) > 1.5) roll(clamp(scrollY + v * 14, a, z), true); on = false; }, ck = (e: MouseEvent) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', ck, true);
    return () => { el.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', ck, true); };
  }, [row]);
  return (
    <section ref={root} className="line" style={{ '--n': children.length, '--ar': ar } as CSSProperties}><div className="line-in">
      <div className="shelf-t"><H lines={lines} x={[0, 0.9]} /><div className="shelf-r"><p>{line}</p>{tags && <p className="m dim">{tags.join(' / ')}</p>}<Links l={links} /></div></div>
      <div className="line-w"><div ref={row} className="line-t">{children}</div></div>
      <span className="line-b" aria-hidden><i ref={bar} /></span>
    </div></section>
  );
}
const RATIO: Record<string, number> = { 'ceo-letter': 3090, 'ceo-run': 3090, 'ceo-shifts': 2476, 'ceo-years': 2746, 'mix-discover': 1440, 'mix-lonres': 2850, 'mix-nevon': 1786, 'mix-puzzroo': 1276, 'mix-reset': 1320, 'pd-curve': 2690, 'pd-order': 2692, 'pd-spotlight': 3172, 'pd-staples': 2848, 'pd-welcome': 3150, 'pd-work': 3150, 'sa-checkin': 1500, 'sa-near': 1864, 'sa-savings': 2068, 'sa-seasonal': 2128, 'sa-tomorrow': 1532, 'sa-tuneup': 1970, 'sig-activate': 2650, 'sig-broken': 2946, 'sig-habit': 2460, 'sig-iphone': 2406, 'sig-studio': 2396, 'sig-welcome': 2664 };
/** One email in a fixed window. Rest the pointer on it, or tap it, and it scrolls through to the end. */
function Mail({ m, by }: { m: string; by: string }) {
  const [open, setOpen] = useState(false);
  return <button className="card mail-c" data-open={open || undefined} data-cursor="Read" aria-label={`Read this ${by.toLowerCase()} email`} onClick={() => setOpen(!open)} style={{ '--r': RATIO[m] / 960, ...blur(`/mail/${m}`) } as CSSProperties}><img src={`/mail/${m}-s.webp`} srcSet={`/mail/${m}-s.webp 520w, /mail/${m}.webp 960w`} sizes="(max-width:767px) 66vw, 23vw" width={960} height={RATIO[m]} alt="" loading="lazy" decoding="async" draggable={false} /></button>;
}
/** The same page in black and in light. The edge follows the pointer; without one it crosses as the row goes by. */
function Skin({ k, at }: { k: string; at: number }) {
  const root = useRef<HTMLDivElement>(null), d = useRef<HTMLDivElement>(null), im = useRef<HTMLImageElement>(null), bar = useRef<HTMLElement>(null), sizes = '(max-width:767px) 92vw, 60vw';
  useEffect(() => {
    const el = root.current!, sec = el.closest('.line')!, un = track(sec), st = { x: 0.5, w: 0.5, hand: false }; let on = false, last = -1, w = el.clientWidth || 1; const off = watch(el, (v) => (on = v), '0px');
    const mv = (e: PointerEvent) => { if (e.pointerType !== 'touch') { st.hand = true; st.w = clamp((e.clientX - el.getBoundingClientRect().left) / w); } }, out = () => { st.hand = false; };
    const ro = new ResizeObserver(() => { w = el.clientWidth || 1; last = -1; }); ro.observe(el);
    const tick = () => { if (!on || !d.current) return; if (!st.hand) st.w = clamp(0.5 + (at - phase(boxOf(sec)!, 'sticky')) * 0.95, 0.08, 0.92); st.x += (st.w - st.x) * (reduced() ? 1 : 0.14); const x = Math.round(st.x * w * 2) / 2; if (x === last) return; last = x; d.current!.style.transform = `translate3d(${x - w}px,0,0)`; im.current!.style.transform = `translate3d(${w - x}px,0,0)`; bar.current!.style.transform = `translate3d(${x}px,0,0)`; };
    el.addEventListener('pointermove', mv, { passive: true }); el.addEventListener('pointerleave', out); gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); un(); ro.disconnect(); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); };
  }, [at]);
  return <div ref={root} className="card skin" style={blur(`/work/light-${k}`)}><img {...pic(`/work/light-${k}.webp`, sizes)} alt="Priority Plus in light" loading="lazy" draggable={false} /><div ref={d} className="skin-d"><img ref={im} {...pic(`/work/dark-${k}.webp`, sizes)} alt="Priority Plus in black" loading="lazy" draggable={false} style={blur(`/work/dark-${k}`)} /></div><i ref={bar} aria-hidden /><span className="m">Black</span><span className="m">Light</span></div>;
}
export function Shelf({ it }: { it: Item }) {
  const t = { lines: it.lines ?? [it.name], line: it.line, tags: it.tags, links: it.links };
  if (it.skins) return <Row {...t} ar={1.6}>{it.skins.map((k, i) => <Skin key={k} k={k} at={i / Math.max(1, it.skins!.length - 1)} />)}</Row>;
  if (it.pics) return <Row {...t} ar={1.6}>{it.pics.map((s) => <div key={s} className="card" style={blur(s)}><img {...pic(s, '(max-width:767px) 92vw, 60vw')} alt="My previous portfolio" loading="lazy" draggable={false} /></div>)}</Row>;
  return <Row {...t} ar={0.68}>{it.mails!.map((m) => <Mail key={m} m={m} by={it.name} />)}</Row>;
}
/** a row of clips: those on screen play, a click gives one of them its sound */
export function Strip({ s }: { s: StripT }) {
  const box = useRef<HTMLDivElement>(null), { snd, flip, hush } = useSound(box), quiet = useRef(hush); quiet.current = hush;
  useEffect(() => {
    if (reduced()) return; const vids = [...box.current!.querySelectorAll('video')], io = new IntersectionObserver((es) => es.forEach((e) => { const m = e.target as HTMLVideoElement; want(m, e.isIntersecting); if (!e.isIntersecting) quiet.current(m); }), { threshold: 0.12 });
    vids.forEach((m) => io.observe(m)); return () => { io.disconnect(); vids.forEach((m) => want(m, false)); };
  }, []);
  return <Row lines={s.lines} line={s.line} links={s.links} ar={s.clips[0].tall ? 0.5625 : 0.8} box={box}>{s.clips.map((r) => <Reel key={r.id} r={r} on={snd === r.id} flip={flip} />)}</Row>;
}
/** One project per screen; the next slides over the last. */
export function Stack({ items }: { items: Item[] }) {
  const root = useRef<HTMLElement>(null), n = items.length;
  useGlide(root, (el) => [...el.querySelectorAll('.piece-in')].slice(0, -1).map((c, i) => ({ el: c, from: { transform: 'scale(1)', opacity: 1 }, to: { transform: 'scale(.9)', opacity: 0.2 }, at: [i / (n - 1), (i + 1) / (n - 1)] as [number, number] })), 'sticky');
  return (
    <section ref={root} className="stack">{items.map((it) => (
      <article key={it.name} className="piece"><div className="piece-in"><div className="piece-pic" style={blur(it.img)}><img {...pic(it.img, '(max-width:767px) 92vw, 58vw')} alt={`${it.name} preview`} loading="lazy" /></div>
        <div className="piece-t"><H as="h3" lines={[it.name]} /><p>{it.line}</p><p className="m dim">{it.tags.join(' / ')}</p><Links l={it.links} /></div></div></article>))}</section>
  );
}
/** The end of a page: the other four rise into place with the scroll. Only a click opens one. */
export function More({ slug }: { slug: string }) {
  const { go, warm } = useShell(), root = useRef<HTMLElement>(null);
  useGlide(root, (el) => [...apart(el, [0.05, 0.36]), ...[...el.querySelectorAll('li')].flatMap((li, i) => { const at: [number, number] = [0.08 + i * 0.015, 0.4]; return [
    { el: li, from: { transform: `translateY(${110 + i * 80}px)` }, to: { transform: 'translateY(0)' }, at }, { el: li.querySelector('img'), from: { transform: 'scale(1.35)' }, to: { transform: 'scale(1)' }, at }, { el: li.querySelector('.more-ic'), from: { transform: 'translateY(60%) scale(.2)', opacity: 0 }, to: { transform: 'none', opacity: 1 }, at: [0.24 + i * 0.02, 0.42] as [number, number] }]; })]);
  return (
    <section ref={root} className="more"><H lines={['MORE {WORK.}']} /><ul>{WORK.filter((w) => w.slug !== slug).map((w) => (
      <li key={w.slug}><a href={`/work/${w.slug}`} data-cursor="Open" onPointerEnter={() => warm(w.img)} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(`/work/${w.slug}`, { img: w.img, el: e.currentTarget.querySelector('.more-pic') }); }}>
        <span className="more-pic" style={blur(w.img)}><img {...pic(w.img, '(max-width:767px) 46vw, 24vw')} alt="" loading="lazy" /></span><i className="more-ic" style={{ backgroundImage: `url(/icons/${w.model}.webp)` }} aria-hidden /><span className="more-t"><span className="h"><span className="sr">{w.title}</span><span aria-hidden><Glyphs t={w.title} /></span></span><Arrow /></span></a></li>))}</ul></section>
  );
}

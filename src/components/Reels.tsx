'use client';
import { useEffect, useRef, useState } from 'react';
import H from './H';
import { REELS } from '@/lib/work';
import { reduced, useProgress, watch } from '@/lib/motion';
export function Reel({ id, name }: { id: string; name: string }) {
  const v = useRef<HTMLVideoElement>(null), [snd, setSnd] = useState(false);
  useEffect(() => { const el = v.current!; const off = watch(el, (on) => { if (on && !reduced()) el.play().catch(() => {}); else { el.pause(); el.muted = true; setSnd(false); } }, '0px');
    const other = (e: Event) => { if ((e as CustomEvent).detail !== id) { el.muted = true; setSnd(false); } }; addEventListener('reel-sound', other); return () => { off(); removeEventListener('reel-sound', other); }; }, [id]);
  const flip = () => { const el = v.current!; const next = !snd; el.muted = !next; setSnd(next); if (next) { dispatchEvent(new CustomEvent('reel-sound', { detail: id })); el.play().catch(() => {}); } };
  return <button className="reel" data-on={snd || undefined} data-cursor={snd ? 'Mute' : 'Sound on'} onClick={flip} aria-label={`${name}: ${snd ? 'mute' : 'play with sound'}`}><video ref={v} src={`/reels/${id}.mp4`} poster={`/reels/${id}.jpg`} muted loop playsInline preload="none" /></button>;
}
export default function Reels() {
  const root = useRef<HTMLElement>(null), tr = useRef<HTMLDivElement>(null);
  useProgress(root, (p) => { if (innerWidth < 768 || reduced()) { tr.current!.style.transform = ''; return; } const d = Math.max(0, tr.current!.scrollWidth - innerWidth); tr.current!.style.transform = `translate3d(${-d * p}px,0,0)`; });
  return (
    <section ref={root} className="reels"><div className="reels-in"><div ref={tr} className="reels-t">
      <div className="reels-h"><H lines={['CUT BY {AI.}', 'DIRECTED', 'BY ME.']} x={[0, 0.9, 0.3]} /><p className="m dim">Recent edits for<br />Sig Signature.</p></div>
      {REELS.map((r) => <Reel key={r.id} {...r} />)}
    </div></div></section>
  );
}

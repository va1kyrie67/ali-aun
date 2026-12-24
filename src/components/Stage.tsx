'use client';
import { useRef } from 'react';
import { Glyphs } from './H';
import dynamic from 'next/dynamic';
import { useProgress } from '@/lib/motion';
import { smooth } from '@/lib/pixel';
const BuildA = dynamic(() => import('./Voxels'), { ssr: false });
export default function Stage() {
  const root = useRef<HTMLElement>(null), p = useRef(0), t = useRef<HTMLHeadingElement>(null);
  useProgress(root, (v) => { p.current = v; const s = t.current!.style; s.setProperty('--a', String(0.13 + 0.87 * smooth(v, 0.08, 0.34))); s.setProperty('--b', String(0.13 + 0.87 * smooth(v, 0.48, 0.62))); });
  return (
    <section ref={root} className="stage"><div className="stage-in">
      <div className="stage-3d"><BuildA p={p} /></div>
      <div className="stage-t">
        <h2 ref={t} className="h"><span className="sr">Build from zero. Break it first.</span>
          <span aria-hidden className="ln" style={{ '--x': 0 } as React.CSSProperties}><span className="a"><Glyphs t="BUILD FROM" /></span></span>
          <span aria-hidden className="ln" style={{ '--x': 1.85 } as React.CSSProperties}><span className="a"><Glyphs t="{ZERO}." /></span> <span className="b"><Glyphs t="BREAK" /></span></span>
          <span aria-hidden className="ln" style={{ '--x': 0.84 } as React.CSSProperties}><span className="b"><Glyphs t="IT FIRST." /></span></span></h2>
        <p className="m dim">Build with purpose,<br />test with care.</p>
      </div>
    </div></section>
  );
}

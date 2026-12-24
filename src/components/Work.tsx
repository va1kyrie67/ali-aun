'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Group } from 'three';
import H, { Glyphs } from './H';
import { Arrow } from './Bits';
import { useShell } from './Shell';
import { WORK, focus } from '@/lib/work';
import { model, stage } from '@/lib/models';
import { reduced, watch } from '@/lib/motion';
export default function Work() {
  const { go } = useShell(), [on, setOn] = useState(0), act = useRef(0), list = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null); act.current = on;
  useEffect(() => {
    const c = cv.current!, st = stage(c, { ortho: true }), gs: Group[] = WORK.map((w) => { const g = model(w.model); st.scene.add(g); return g; });
    const slots = [...list.current!.querySelectorAll('.row-ic')]; let vis = false; const off = watch(c, (v) => (vis = v)), still = reduced(), rot = WORK.map(() => 0), sc = WORK.map(() => 1);
    const tick = (t: number) => {
      if (!vis) return; const o = c.getBoundingClientRect();
      gs.forEach((g, i) => { const b = slots[i].getBoundingClientRect(), a = act.current === i, k = b.width / 3.3; sc[i] += ((a ? 1.18 : 1) - sc[i]) * 0.1; rot[i] += (still ? 0 : a ? 0.022 : 0);
        if (!a) rot[i] += (Math.round(rot[i] / 6.283) * 6.283 - rot[i]) * 0.06;
        g.position.set(b.left - o.left + b.width / 2, -(b.top - o.top + b.height / 2) + (still ? 0 : Math.sin(t * 1.3 + i) * 3), 0); g.scale.setScalar(k * sc[i]); g.rotation.set(0.14, (i % 2 ? 0.42 : -0.42) + rot[i], i % 2 ? -0.05 : 0.05); });
      st.draw();
    };
    st.draw(); gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); st.free(); };
  }, []);
  return (
    <section id="work" className="work"><div className="work-me" aria-hidden /><div className="cols" aria-hidden><i /><i /><i /><i /></div>
      <div className="work-h"><H lines={['LESS TALK.', 'MORE {SHIPPED.}']} x={[0, 1.2]} /><p className="m">Five things I do,<br />shown not told.</p></div>
      <div ref={list} className="rows"><canvas ref={cv} aria-hidden />
        {WORK.map((w, i) => (
          <a key={w.slug} href={`/work/${w.slug}`} className="row" data-on={on === i || undefined} data-cursor="Open" onPointerEnter={(e) => { if (e.pointerType !== 'touch') setOn(i); }} onFocus={() => setOn(i)}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setOn(i); go(`/work/${w.slug}`, { img: w.img, el: e.currentTarget.querySelector('.row-pic') }); }}>
            <span className="row-ic" /><span className="row-t h"><span className="sr">{w.title}</span><span aria-hidden><Glyphs t={w.title} /></span></span><span className="row-tag m">{w.tag}</span>
            <span className="row-pic"><img src={w.img} alt="" loading="lazy" style={{ objectPosition: focus(w.img) }} /></span><span className="row-go"><Arrow /></span>
          </a>))}
      </div>
    </section>
  );
}

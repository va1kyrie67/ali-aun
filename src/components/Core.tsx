'use client';
import { useEffect, useRef, useState } from 'react';
import H from './H';
import { CoreCubes } from './Voxels';
import { reduced } from '@/lib/motion';
const M = [['Test', 'Find it before they do.'], ['Build', 'Sites and emails that hold up.'], ['Automate', 'Let the boring work run itself.'], ['Create', 'Reels, posts and stories.']];
export default function Core() {
  const [i, setI] = useState(0), held = useRef(false);
  useEffect(() => { if (reduced()) return; const id = setInterval(() => { if (!held.current) setI((k) => (k + 1) % 4); }, 3600); return () => clearInterval(id); }, []);
  return (
    <section id="about" className="core">
      <div className="core-l"><p className="tag" data-reveal=""><span>Who am I</span></p><H lines={['ONE MIND.', 'FOUR', '{MODES.}']} x={[0, 1.2, 0.4]} /></div>
      <div className="core-3d"><CoreCubes i={i} /></div>
      <ul className="core-r">{M.map(([t, d], k) => <li key={t} data-on={k === i || undefined}><button aria-pressed={k === i} onPointerEnter={(e) => { if (e.pointerType !== 'touch') { held.current = true; setI(k); } }} onPointerLeave={() => (held.current = false)} onFocus={() => setI(k)} onClick={() => { held.current = true; setI(k); }}><span className="core-n"><Dot /> {t}</span><span className="m">{d}</span></button></li>)}</ul>
    </section>
  );
}
const Dot = () => <i aria-hidden />;

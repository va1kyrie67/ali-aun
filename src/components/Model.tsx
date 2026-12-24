'use client';
import { useEffect, useRef } from 'react';
import { Group } from 'three';
import gsap from 'gsap';
import { model, ModelName, stage } from '@/lib/models';
import { reduced, watch } from '@/lib/motion';
const FACE: Record<ModelName, number> = { jar: -0.1, layers: 0, mailbox: -0.62, arm: -0.3, clapper: -0.36 };
export default function Model({ n }: { n: ModelName }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const st = stage(cv.current!, { fov: 26 }), toy = model(n), h = new Group(); h.add(toy.g); st.scene.add(h); let on = true, mx = 0, my = 0; const off = watch(cv.current!, (v) => (on = v)), still = reduced();
    const mv = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }; addEventListener('pointermove', mv, { passive: true });
    st.cam.position.set(0, 1.5, 8.6); st.cam.lookAt(0, -0.06, 0); toy.tick(0.3);
    const tick = (t: number) => { if (!on) return; if (!still) toy.tick((t / 3.2) % 1); h.rotation.y += (FACE[n] + mx * 1.1 - h.rotation.y) * 0.08; h.rotation.x += (my * 0.45 - h.rotation.x) * 0.08; st.draw(); };
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); removeEventListener('pointermove', mv); st.free(); };
  }, [n]);
  return <canvas ref={cv} className="wp-model" aria-hidden />;
}

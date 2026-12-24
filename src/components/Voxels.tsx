'use client';
import { MutableRefObject, useEffect, useRef } from 'react';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { stage } from '@/lib/models';
import { LETTER_A, rng, smooth } from '@/lib/pixel';
import { reduced, watch } from '@/lib/motion';

const lime = () => new T.MeshStandardMaterial({ color: 0xa6ea00, roughness: 0.38, envMapIntensity: 0.5, emissive: 0x9ad000, emissiveIntensity: 0.3, toneMapped: false });

/** The lime A: assembles, breaks apart, reforms. Driven only by scroll progress. */
export default function BuildA({ p }: { p: MutableRefObject<number> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const st = stage(cv.current!, { fov: 26, points: false }), R = rng(4), D = 3, n = LETTER_A.length * D;
    const mesh = new T.InstancedMesh(new RoundedBoxGeometry(0.94, 0.94, 0.94, 2, 0.1), lime(), n); mesh.frustumCulled = false;
    const hold = new T.Group(); hold.add(mesh); st.scene.add(hold);
    const cells = Array.from({ length: n }, (_, i) => {
      const c = LETTER_A[i % LETTER_A.length], z = Math.floor(i / LETTER_A.length) - 1, home = new T.Vector3(c.x - 8.5, 6.5 - c.y, z);
      const dir = new T.Vector3(home.x * 0.9 + (R() - 0.5) * 9, home.y * 0.9 + (R() - 0.5) * 9, (R() - 0.35) * 16).multiplyScalar(0.9 + R() * 0.7);
      return { home, dir, spin: new T.Vector3(R() * 6, R() * 6, R() * 6), delay: (13 - c.y) / 14 * 0.6 + R() * 0.2 };
    });
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    let on = false, cur = 0, mx = 0, my = 0; const off = watch(cv.current!, (x) => (on = x));
    const move = (ev: PointerEvent) => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', move, { passive: true });
    const still = reduced();
    const tick = (t: number) => {
      if (!on) return; const target = still ? 0.45 : p.current; cur += (target - cur) * 0.12;
      const br = smooth(cur, 0.5, 0.7) * (1 - smooth(cur, 0.78, 0.97));
      cells.forEach((c, i) => {
        const b = smooth(cur / 0.36, c.delay, c.delay + 0.22);
        v.copy(c.home).addScaledVector(c.dir, br); v.y += (1 - b) * -9 - br * br * 2;
        e.set(c.spin.x * br + (1 - b) * 2, c.spin.y * br, c.spin.z * br); q.setFromEuler(e); s.setScalar(Math.max(0.0001, b * (1 - br * 0.25)));
        mesh.setMatrixAt(i, m.compose(v, q, s));
      }); mesh.instanceMatrix.needsUpdate = true;
      hold.rotation.y += (-0.55 + cur * 1.1 + mx * 0.5 - hold.rotation.y) * 0.08; hold.rotation.x += (0.16 + my * 0.3 - hold.rotation.x) * 0.08; hold.position.y = still ? 0 : Math.sin(t * 0.9) * 0.25;
      st.fit(); st.cam.position.z = Math.max(46, 46 / Math.min(1, (st.size.w / st.size.h) * 1.05)); st.draw();
    };
    st.draw(); // compile shaders now, not when scrolled to
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); removeEventListener('pointermove', move); st.free(); };
  }, [p]);
  return <canvas ref={cv} aria-hidden />;
}

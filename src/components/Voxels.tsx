'use client';
import { MutableRefObject, useEffect, useRef } from 'react';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { stage, Lime } from '@/lib/models';
import { LETTER_A, SHAPES, rng, smooth } from '@/lib/pixel';
import { reduced, watch } from '@/lib/motion';

const dark = () => new T.MeshPhysicalMaterial({ color: 0x141514, roughness: 0.22, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.12 });

/** The lime A: assembles, breaks apart, reforms. Driven only by scroll progress. */
export function BuildA({ p }: { p: MutableRefObject<number> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const st = stage(cv.current!, { fov: 26, points: false }), R = rng(4), D = 3, n = LETTER_A.length * D;
    const mesh = new T.InstancedMesh(new RoundedBoxGeometry(0.94, 0.94, 0.94, 2, 0.1), Lime(), n); mesh.frustumCulled = false;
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

/** One pile of cubes, four jobs: morphs between shapes, turns under drag. */
export function CoreCubes({ i }: { i: number }) {
  const cv = useRef<HTMLCanvasElement>(null), want = useRef(i); want.current = i;
  useEffect(() => {
    const c0 = cv.current!, st = stage(c0, { fov: 26, points: false }), R = rng(9), keys = Object.keys(SHAPES) as (keyof typeof SHAPES)[];
    const sets = keys.map((k) => { const g = SHAPES[k], h = g.length, w = g[0].length, o: { v: T.Vector3; l: boolean }[] = []; g.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') for (const z of ch === '2' ? [-0.5, 0.5, 1.2] : [-0.5, 0.5]) o.push({ v: new T.Vector3(x - (w - 1) / 2, (h - 1) / 2 - y, z), l: ch === '2' }); })); return o.sort((a, b) => Number(a.l) - Number(b.l)); });
    const nd = Math.max(...sets.map((s) => s.filter((x) => !x.l).length)), nl = Math.max(...sets.map((s) => s.filter((x) => x.l).length));
    const geo = new RoundedBoxGeometry(0.93, 0.93, 0.93, 2, 0.12), md = new T.InstancedMesh(geo, dark(), nd), ml = new T.InstancedMesh(geo, Lime(), nl);
    const hold = new T.Group(); hold.add(md, ml); st.scene.add(hold); md.frustumCulled = ml.frustumCulled = false;
    const ring = new T.Mesh(new T.TorusGeometry(11.6, 0.045, 8, 140), new T.MeshBasicMaterial({ color: 0x5a5d55 })); ring.rotation.x = 1.25; st.scene.add(ring);
    const sat = [0, 1, 2, 3].map(() => { const b = new T.Mesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.16), Lime()); st.scene.add(b); return b; });
    const mk = (n: number, lime: boolean) => Array.from({ length: n }, (_, k) => ({ lime, k, p: new T.Vector3((R() - 0.5) * 40, (R() - 0.5) * 30, (R() - 0.5) * 30), s: 0, w: 0.05 + R() * 0.07, sw: (R() - 0.5) * 5 }));
    const bits = [...mk(nd, false), ...mk(nl, true)], split = sets.map((s) => [s.filter((x) => !x.l), s.filter((x) => x.l)]);
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), z = new T.Vector3();
    let on = false, ry = 0, vy = 0, drag = false, lx = 0; const off = watch(c0, (x) => (on = x)), still = reduced();
    const dn = (ev: PointerEvent) => { drag = true; lx = ev.clientX; }, mv = (ev: PointerEvent) => { if (drag) { vy = (ev.clientX - lx) * 0.008; ry += vy; lx = ev.clientX; } }, up = () => (drag = false);
    c0.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    const tick = (t: number) => {
      if (!on) return; const [sd, sl] = split[want.current];
      for (const b of bits) {
        const list = b.lime ? sl : sd, tg = list[b.k % list.length], show = b.k < list.length ? 1 : 0, k = still ? 1 : b.w;
        z.copy(tg.v); const d = b.p.distanceTo(z); b.p.lerp(z, k); b.s += (show - b.s) * k * 1.4;
        const a = Math.min(1, d / 6) * b.sw; e.set(a, a, a); q.setFromEuler(e); s.setScalar(Math.max(0.0001, b.s));
        (b.lime ? ml : md).setMatrixAt(b.k, m.compose(b.p, q, s));
      } md.instanceMatrix.needsUpdate = ml.instanceMatrix.needsUpdate = true;
      if (!drag) { ry += vy; vy *= 0.94; ry *= 0.985; }
      hold.rotation.y = ry + (still ? -0.4 : Math.sin(t * 0.55) * 0.5); hold.rotation.x = 0.14;
      sat.forEach((b, k) => { const a = (still ? 0 : t * 0.35) + (k * Math.PI) / 2, act = k === want.current; b.position.set(Math.cos(a) * 11.6, -Math.sin(a) * 11.6 * Math.cos(1.25), Math.sin(a) * 11.6 * Math.sin(1.25)); b.rotation.set(t * 0.5, t * 0.7, 0); b.scale.setScalar(b.scale.x + ((act ? 1.5 : 0.5) - b.scale.x) * 0.1); });
      st.fit(); st.cam.position.set(0, 0, 44 / Math.min(1, (st.size.w / st.size.h) * 0.82)); st.draw();
    };
    st.draw(); // compile shaders now, not when scrolled to
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); c0.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); st.free(); };
  }, []);
  return <canvas ref={cv} aria-hidden data-cursor="Drag" style={{ touchAction: 'pan-y' }} />;
}

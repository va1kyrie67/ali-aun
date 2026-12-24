import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export const envFor = (r: T.WebGLRenderer) => { const p = new T.PMREMGenerator(r), t = p.fromScene(new RoomEnvironment(), 0.03).texture; p.dispose(); return t; };
const M = (c: number, o: T.MeshPhysicalMaterialParameters = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.25, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15, ...o });
const K = () => M(0x080908, { envMapIntensity: 0.4 }), W = () => M(0xf2f2ee, { metalness: 0 }), S = () => M(0x9a9d98, { metalness: 0.8 });
export const Lime = () => M(0xa6ea00, { metalness: 0, roughness: 0.38, envMapIntensity: 0.5, emissive: 0x9ad000, emissiveIntensity: 0.3, toneMapped: false });
const G = Lime;
const rr = (w: number, h: number, q: number) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
const pl = (p: number[][]) => { const s = new T.Shape(); p.forEach((a, i) => (i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]))); return s; };
const ex = (s: T.Shape, d: number, m: T.Material, b = 0.06) => new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 18 }), m);
const at = <O extends T.Object3D>(o: O, x: number, y: number, z: number) => (o.position.set(x, y, z), o);
const TAU = Math.PI * 2;
const ramp = (u: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); };
/** up between a..b, held, back down between c..d */
const pulse = (u: number, a: number, b: number, c: number, d: number) => ramp(u, a, b) - ramp(u, c, d);
const box = (w: number, h: number, d: number, m: T.Material, r = 0.06) => new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
const cyl = (r: number, h: number, m: T.Material, r2 = r) => new T.Mesh(new T.CylinderGeometry(r, r2, h, 48), m);
const ball = (r: number, m: T.Material) => new T.Mesh(new T.SphereGeometry(r, 32, 24), m);
const glass = () => new T.MeshPhysicalMaterial({ color: 0xe9ffe0, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false });
const group = (...o: T.Object3D[]) => { const g = new T.Group(); if (o.length) g.add(...o); return g; };

export type ModelName = 'jar' | 'layers' | 'mailbox' | 'arm' | 'clapper';
export type Toy = { g: T.Group; tick: (u: number) => void };
/** Five little machines. tick(u) runs one seamless loop, u in 0..1. */
export function model(n: ModelName): Toy {
  const g = new T.Group(); let tick: Toy['tick'] = () => {};
  if (n === 'jar') { // a bug, caught
    const bug = group(), legs: T.Mesh[] = [], shell = ball(0.5, G()); shell.scale.set(0.92, 0.8, 1.12);
    const seam = box(0.035, 0.5, 1.0, K(), 0.015); seam.position.y = 0.2; const head = ball(0.29, K()); head.position.set(0, 0.02, 0.58); bug.add(shell, at(seam, 0, 0.17, -0.02), head);
    for (const x of [-1, 1]) {
      bug.add(at(ball(0.095, W()), x * 0.15, 0.13, 0.78), at(ball(0.045, K()), x * 0.16, 0.14, 0.865), at(ball(0.11, K()), x * 0.24, 0.29, 0.16), at(ball(0.09, K()), x * 0.24, 0.29, -0.2));
      const an = cyl(0.022, 0.4, K()); an.position.set(x * 0.17, 0.35, 0.68); an.rotation.set(0.35, 0, x * -0.5); bug.add(an, at(ball(0.055, G()), x * 0.27, 0.52, 0.75));
      for (let i = 0; i < 3; i++) { const l = cyl(0.04, 0.42, K()); l.position.set(x * 0.52, -0.24, 0.32 - i * 0.32); l.rotation.z = x * 0.7; legs.push(l); bug.add(l); }
    }
    bug.rotation.y = 0.5; const lid = group(cyl(1.12, 0.36, K()), at(cyl(1.0, 0.12, G()), 0, 0.2, 0), at(cyl(1.13, 0.07, G()), 0, -0.1, 0));
    const wall = new T.Mesh(new T.CylinderGeometry(1.08, 1.08, 1.9, 64, 1, true), glass()); wall.renderOrder = 3;
    const shine = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 1.45, 24, 1, true, 0.25, 0.22), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); shine.renderOrder = 4;
    g.add(at(cyl(1.12, 0.2, K()), 0, -1.12, 0), at(cyl(1.0, 0.06, G()), 0, -0.99, 0), bug, wall, shine, lid);
    tick = (u) => { const j = Math.abs(Math.sin(u * TAU)), h = Math.pow(j, 0.8) * 0.5; bug.position.y = -0.46 + h; bug.rotation.z = Math.sin(u * TAU * 2) * 0.12; bug.rotation.x = -h * 0.5; lid.position.y = 1.06 + Math.max(0, h - 0.42) * 1.6; lid.rotation.z = Math.max(0, h - 0.42) * 0.8 * Math.sign(Math.sin(u * TAU)); legs.forEach((l, i) => (l.rotation.x = Math.sin(u * TAU * 4 + i * 1.7) * 0.5)); };
  }
  if (n === 'layers') { // a page, taken apart
    const slab = (m: T.Material) => { const s = ex(rr(2.5, 1.8, 0.2), 0.1, m, 0.04); s.position.z = -0.05; return s; };
    const a = group(slab(K())), b = group(slab(W())), c = group(slab(G()));
    for (let i = 0; i < 5; i++) a.add(at(box(0.03, 1.6, 0.03, G(), 0.01), -1 + i * 0.5, 0, 0.12)); for (let i = 0; i < 4; i++) a.add(at(box(2.3, 0.03, 0.03, G(), 0.01), 0, -0.66 + i * 0.44, 0.12));
    b.add(at(box(2.1, 0.24, 0.08, K(), 0.04), 0, 0.62, 0.12), at(box(0.95, 0.85, 0.1, G(), 0.06), -0.57, -0.14, 0.12)); [0.2, -0.08, -0.36].forEach((y, i) => b.add(at(box(i === 2 ? 0.55 : 0.95, 0.13, 0.07, S(), 0.03), i === 2 ? 0.37 : 0.57, y, 0.12)));
    const cur = ex(pl([[0, 0.5], [0, -0.42], [0.2, -0.22], [0.34, -0.54], [0.5, -0.47], [0.36, -0.16], [0.62, -0.16]]), 0.14, K(), 0.03); cur.scale.setScalar(1.15);
    c.add(at(box(0.5, 0.12, 0.05, K(), 0.03), -0.82, 0.62, 0.1), at(ball(0.07, K()), 0.75, 0.62, 0.1), at(ball(0.07, K()), 1, 0.62, 0.1), cur);
    const tilt = group(a, b, c); tilt.rotation.set(-0.98, 0, 0.62); g.add(tilt);
    tick = (u) => { const d = 0.38 + 0.5 * pulse(u, 0.02, 0.34, 0.62, 0.94); a.position.z = -d; c.position.z = d; const k = pulse(u, 0.42, 0.48, 0.5, 0.58); cur.position.set(-0.2 + 0.24 * Math.sin(u * TAU), -0.12, 0.26 - k * 0.16); };
  }
  if (n === 'mailbox') { // you've got mail
    const arch = (w: number, h: number) => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, -h); s.lineTo(r, -h); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(-r, -h); return s; };
    const body = ex(arch(1.5, 0.62), 2, K(), 0.07), mouth = ex(arch(1.24, 0.5), 0.02, M(0x1c211a, { roughness: 0.6 }), 0.01), door = group(at(ex(arch(1.5, 0.62), 0.08, G(), 0.05), 0, 0.62, 0), at(ball(0.09, K()), 0, 1.02, 0.18));
    const env = group(box(1.0, 0.66, 0.05, W(), 0.03), at(ex(pl([[-0.46, 0.3], [0, -0.06], [0.46, 0.3], [0.46, 0.25], [0, -0.13], [-0.46, 0.25]]), 0.02, K(), 0.004), 0, 0, 0.03), at(ball(0.1, G()), 0, -0.09, 0.04)); env.rotation.set(-0.5, 0, 0);
    const flag = group(at(box(0.09, 1, 0.13, G(), 0.03), 0, 0.42, 0), at(box(0.09, 0.36, 0.5, G(), 0.04), 0, 0.78, 0.22));
    g.add(at(body, 0, 0.1, -1.1), at(mouth, 0, 0.1, 0.98), at(door, 0, -0.52, 1.02), env, at(flag, 0.86, 0.12, 0), at(cyl(0.1, 0.06, W()), 0.84, 0.12, 0), at(box(0.42, 0.95, 0.42, M(0x20231f), 0.06), 0, -1.05, 0), at(cyl(0.62, 0.12, G()), 0, -1.5, 0)); flag.children.forEach((c) => (c.position.x += 0.02));
    tick = (u) => { const d = pulse(u, 0.04, 0.24, 0.76, 0.96), e = pulse(u, 0.18, 0.42, 0.62, 0.8); door.rotation.x = d * 1.75; env.position.set(0, 0.12 + e * 0.62, 0.5 + e * 0.95); env.rotation.x = -0.5 + e * 0.35; env.scale.setScalar(0.72 + e * 0.38); flag.rotation.x = 1.45 * (1 - pulse(u, 0.3, 0.44, 0.7, 0.86)); g.rotation.z = Math.sin(u * TAU * 2) * 0.03 * d; };
  }
  if (n === 'arm') { // picks up the next job
    const L = 1.1, link = (m: T.Material, w: number) => group(at(box(w, L, w, m, 0.09), 0, L / 2, 0)), lo = link(K(), 0.36), up = link(W(), 0.27), hand = group(box(0.5, 0.16, 0.34, K(), 0.05), at(box(0.09, 0.4, 0.24, G(), 0.03), -0.25, -0.2, 0), at(box(0.09, 0.4, 0.24, G(), 0.03), 0.25, -0.2, 0));
    const j = (r: number, d: number) => { const c = group(cyl(r, d, G()), cyl(r * 0.45, d + 0.05, K())); c.rotation.x = Math.PI / 2; return c; }, j1 = j(0.3, 0.56), j2 = j(0.24, 0.5), j3 = j(0.16, 0.42), job = group(box(0.4, 0.4, 0.4, G(), 0.07)), job2 = group(box(0.4, 0.4, 0.4, G(), 0.07));
    const by = -0.72; g.add(at(cyl(0.62, 0.22, K(), 0.74), 0, -1.12, 0), at(cyl(0.42, 0.3, W(), 0.5), 0, -0.88, 0), lo, up, hand, at(j1, 0, by, 0), j2, j3, job, job2, at(box(0.95, 0.12, 0.8, K(), 0.05), -1.32, -1.17, 0), at(box(0.95, 0.12, 0.8, K(), 0.05), 1.32, -1.17, 0), at(box(0.7, 0.03, 0.56, G(), 0.01), 1.32, -1.1, 0)); lo.position.y = by;
    tick = (u) => {
      const s = pulse(u, 0.1, 0.46, 0.6, 0.94), th = Math.PI * (1 - s), sw = Math.sin(th), R = 1.3 + 0.88 * Math.pow(sw, 0.8), tx = Math.cos(th) * R, ty = by + sw * R + 0.12 * (1 - sw), dx = tx, dy = ty - by, d = Math.min(2 * L - 0.004, Math.hypot(dx, dy)), base = Math.atan2(dy, dx), k = Math.acos(d / (2 * L)) * (tx < 0 ? -1 : 1), a = base + k;
      const ex1 = Math.cos(a) * L, ey1 = by + Math.sin(a) * L; lo.rotation.z = a - Math.PI / 2; up.position.set(ex1, ey1, 0); up.rotation.z = Math.atan2(ty - ey1, tx - ex1) - Math.PI / 2; j2.position.set(ex1, ey1, 0); j3.position.set(tx, ty, 0); hand.position.set(tx, ty - 0.18, 0);
      const held = u > 0.08 && u < 0.53, sq = pulse(u, 0.02, 0.08, 0.5, 0.56); hand.children[1].position.x = -0.32 + sq * 0.07; hand.children[2].position.x = 0.32 - sq * 0.07;
      job.position.set(held ? tx : u < 0.5 ? -1.3 : 1.3, held ? ty - 0.42 : -0.9, 0); job.scale.setScalar(Math.max(0.001, 1 - ramp(u, 0.84, 0.94))); job2.position.set(-1.3, -0.9, 0); job2.scale.setScalar(Math.max(0.001, ramp(u, 0.7, 0.86)));
    };
  }
  if (n === 'clapper') { // and... action
    const bar = () => { const b = group(at(ex(rr(2.6, 0.4, 0.07), 0.26, K(), 0.04), 1.3, 0, -0.13)); for (let i = 0; i < 4; i++) b.add(at(ex(pl([[-0.16, -0.18], [0.12, -0.18], [0.3, 0.18], [0.02, 0.18]]), 0.06, i % 2 ? W() : G(), 0.01), 0.36 + i * 0.6, 0, 0.16)); return b; };
    const top = bar(), low = bar(); low.children.slice(1).forEach((c) => (c.rotation.y = Math.PI)); low.children.slice(1).forEach((c) => (c.position.z += 0.07));
    g.add(at(ex(rr(2.6, 1.6, 0.12), 0.26, K(), 0.05), 0, -0.52, -0.13), at(low, -1.3, 0.5, 0), at(top, -1.3, 0.93, 0), at(ex(pl([[-0.32, 0.42], [0.46, 0], [-0.32, -0.42]]), 0.2, G(), 0.06), 0, -0.55, 0.16), at(box(0.7, 0.05, 0.03, S(), 0.01), -0.8, -1.16, 0.2), at(box(0.7, 0.05, 0.03, S(), 0.01), 0.8, -1.16, 0.2), at(ball(0.1, W()), -1.18, 0.72, 0.2));
    tick = (u) => { const o = ramp(u, 0.02, 0.4) - Math.pow(Math.min(1, Math.max(0, (u - 0.52) / 0.1)), 2); top.rotation.z = o * 0.46; const hit = u > 0.62 ? Math.exp(-(u - 0.62) * 16) * Math.sin((u - 0.62) * 70) : 0; g.position.y = hit * 0.08; g.rotation.z = hit * 0.04; };
  }
  // fit every toy to the same frame through its whole loop
  const [k, y, x] = { jar: [1.08, 0, 0], layers: [1.02, 0.02, 0], mailbox: [0.86, 0.12, 0.2], arm: [1.0, 0.12, 0], clapper: [0.88, -0.2, 0] }[n], fit = new T.Group(); g.children.slice().forEach((c) => fit.add(c)); fit.scale.setScalar(k); fit.position.set(x, y, 0); g.add(fit);
  tick(0); return { g, tick };
}
export function lights(s: T.Object3D, points = true) {
  const k = new T.DirectionalLight(0xffffff, 2.2); k.position.set(-2, 4, 5); if (!points) { s.add(k); return; }
  const l = new T.PointLight(0xc8ff00, 34); l.position.set(2.6, -1.6, 1.6);
  const b = new T.PointLight(0xc8ff00, 22); b.position.set(-2.6, 0.6, -1); s.add(k, l, b);
}
/** plain three.js canvas: sizes itself, pauses off screen, cleans up */
export function stage(canvas: HTMLCanvasElement, o: { fov?: number; ortho?: boolean; points?: boolean }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.25)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const scene = new T.Scene(); scene.environment = envFor(r); lights(scene, o.points ?? true);
  const cam: T.PerspectiveCamera | T.OrthographicCamera = o.ortho ? new T.OrthographicCamera(-1, 1, 1, -1, -500, 500) : new T.PerspectiveCamera(o.fov ?? 28, 1, 0.1, 200);
  const size = { w: 1, h: 1 };
  const fit = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; if (w === size.w && h === size.h) return; size.w = w; size.h = h; r.setSize(w, h, false);
    if (cam instanceof T.PerspectiveCamera) cam.aspect = w / h; else { cam.left = 0; cam.right = w; cam.top = 0; cam.bottom = -h; }
    cam.updateProjectionMatrix();
  };
  const free = () => { scene.traverse((m) => { if (m instanceof T.Mesh) { m.geometry.dispose(); [m.material].flat().forEach((x: T.Material) => x.dispose()); } }); scene.environment?.dispose(); r.dispose(); };
  return { r, scene, cam, size, fit, free, draw: () => { fit(); r.render(scene, cam); } };
}

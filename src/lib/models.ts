import * as T from 'three';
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
const shield = (k: number) => { const s = new T.Shape(); s.moveTo(0, 1.25 * k); s.quadraticCurveTo(0.55 * k, 0.95 * k, 1.05 * k, 0.9 * k); s.quadraticCurveTo(1.1 * k, -0.6 * k, 0, -1.3 * k); s.quadraticCurveTo(-1.1 * k, -0.6 * k, -1.05 * k, 0.9 * k); s.quadraticCurveTo(-0.55 * k, 0.95 * k, 0, 1.25 * k); return s; };
const chev = (d: number) => pl([[-0.16 * d, 0.34], [0.02 * d, 0.34], [-0.22 * d, 0], [0.02 * d, -0.34], [-0.16 * d, -0.34], [-0.42 * d, 0]]);
export type ModelName = 'shield' | 'browser' | 'mail' | 'bot' | 'play';
export function model(n: ModelName) {
  const g = new T.Group();
  if (n === 'shield') g.add(at(ex(shield(1.12), 0.22, G()), 0, 0, -0.25), at(ex(shield(0.94), 0.2, K()), 0, 0, 0.08), at(ex(pl([[-0.55, 0], [-0.33, 0.2], [-0.1, -0.05], [0.42, 0.5], [0.62, 0.28], [-0.1, -0.48]]), 0.12, G(), 0.03), 0, 0.02, 0.4));
  if (n === 'browser') {
    g.add(at(ex(rr(2.5, 1.8, 0.16), 0.12, G()), 0.14, 0.12, -0.3), at(ex(rr(2.5, 1.8, 0.16), 0.16, K()), 0, 0, 0), at(ex(rr(2.3, 0.26, 0.08), 0.03, S(), 0.02), 0, 0.68, 0.24));
    [-0.95, -0.72, -0.49].forEach((x, i) => g.add(at(new T.Mesh(new T.SphereGeometry(0.075, 16, 16), i ? W() : G()), x, 0.68, 0.34)));
    g.add(at(ex(chev(1), 0.1, G(), 0.02), -0.32, -0.2, 0.26), at(ex(chev(-1), 0.1, G(), 0.02), 0.32, -0.2, 0.26), at(ex(pl([[-0.1, -0.42], [0.02, -0.42], [0.14, 0.42], [0.02, 0.42]]), 0.1, W(), 0.02), 0, -0.2, 0.26));
  }
  if (n === 'mail') g.add(at(ex(rr(1.9, 1.5, 0.1), 0.05, W()), 0, 0.55, -0.12), at(ex(rr(1.3, 0.12, 0.04), 0.03, G(), 0.02), 0, 0.95, 0.02), at(ex(rr(1, 0.1, 0.04), 0.03, S(), 0.02), -0.15, 0.72, 0.02), at(ex(rr(2.6, 1.7, 0.14), 0.1, G()), 0, -0.2, -0.4), at(ex(pl([[-1.25, 0.62], [0, -0.32], [1.25, 0.62], [1.25, -1.02], [-1.25, -1.02]]), 0.2, K()), 0, 0, 0.06), at(ex(pl([[-1.25, -1.02], [-0.1, -0.14], [0.1, -0.14], [1.25, -1.02]]), 0.06, M(0x20221f), 0.05), 0, 0, 0.3));
  if (n === 'bot') {
    g.add(at(new T.Mesh(new T.SphereGeometry(0.2, 24, 24), G()), 0, 1.45, 0), at(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.4), S()), 0, 1.15, 0), at(ex(rr(2.2, 1.6, 0.42), 0.7, K(), 0.12), 0, 0.1, -0.4), at(ex(rr(1.7, 0.95, 0.32), 0.06, G(), 0.03), 0, 0.12, 0.42), at(ex(rr(1.58, 0.84, 0.28), 0.06, M(0x050605), 0.03), 0, 0.12, 0.47), at(ex(rr(1.1, 0.35, 0.12), 0.4, S()), 0, -1.05, -0.25));
    for (const x of [-0.38, 0.38]) g.add(at(new T.Mesh(new T.SphereGeometry(0.17, 24, 24), G()), x, 0.14, 0.6), at(ex(rr(0.24, 0.7, 0.1), 0.3, G()), x * 3.5, 0.1, -0.2));
  }
  if (n === 'play') {
    g.add(at(ex(rr(2.6, 1.9, 0.24), 0.14, G()), 0.12, 0.12, -0.34), at(ex(rr(2.6, 1.9, 0.24), 0.24, K()), 0, 0, 0), at(ex(pl([[-0.36, 0.5], [0.52, 0], [-0.36, -0.5]]), 0.16, G(), 0.06), 0, 0.02, 0.32));
    for (const y of [-0.76, 0.76]) for (let i = 0; i < 6; i++) g.add(at(ex(rr(0.2, 0.13, 0.03), 0.03, W(), 0.01), -1 + i * 0.4, y, 0.3));
  }
  return g;
}
export function lights(s: T.Object3D, points = true) {
  const k = new T.DirectionalLight(0xffffff, 2.2); k.position.set(-2, 4, 5); if (!points) { s.add(k); return; }
  const l = new T.PointLight(0xc8ff00, 34); l.position.set(2.6, -1.6, 1.6);
  const b = new T.PointLight(0xc8ff00, 22); b.position.set(-2.6, 0.6, -1); s.add(k, l, b);
}
/** plain three.js canvas: sizes itself, pauses off screen, cleans up */
export function stage(canvas: HTMLCanvasElement, o: { fov?: number; ortho?: boolean; points?: boolean }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.75)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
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

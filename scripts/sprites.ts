// Renders the five animated icons to sprite sheets (8 x 6 frames), so no page needs live 3D for them.
// Bundle with esbuild, load in a browser page, call sheet(name, px) and save the PNG as WebP in public/icons.
import * as T from 'three';
import { envFor, lights, model, ModelName } from '../src/lib/models';
const FACE: Record<ModelName, number> = { jar: -0.1, layers: 0, mailbox: -0.62, arm: -0.3, clapper: -0.36 };
(window as unknown as { sheet: unknown }).sheet = (n: ModelName, px: number, cols = 8, rows = 6) => {
  const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(px * 2, px * 2, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 60), toy = model(n), h = new T.Group(); s.environment = envFor(r); lights(s); cam.position.set(0, 1.5, 8.3); cam.lookAt(0, -0.06, 0); h.add(toy.g); s.add(h);
  const o = document.createElement('canvas'), g = o.getContext('2d')!; o.width = px * cols; o.height = px * rows; g.imageSmoothingQuality = 'high';
  for (let i = 0; i < cols * rows; i++) { const u = i / (cols * rows); toy.tick(u); h.rotation.y = FACE[n] + Math.sin(u * Math.PI * 2) * 0.12; r.render(s, cam); g.drawImage(c, (i % cols) * px, Math.floor(i / cols) * px, px, px); }
  return o.toDataURL('image/png');
};

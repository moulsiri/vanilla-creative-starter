import GUI from 'lil-gui';
import { capabilities } from '../utils/capabilities.js';
export function panel(renderer) {
  const gui = new GUI({ title: 'Development' });
  const state = {
    ...capabilities(),
    fps: 0,
    screen: '',
    pointer: '',
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  };
  const fields = Object.keys(state).map((key) => gui.add(state, key).disable());
  const events = new AbortController();
  window.addEventListener(
    'pointermove',
    (e) => {
      state.pointer = Math.round(e.clientX) + ', ' + Math.round(e.clientY);
    },
    { signal: events.signal },
  );
  let frames = 0,
    since = performance.now(),
    id = 0;
  function tick(now) {
    frames++;
    if (now - since >= 500) {
      state.fps = Math.round((frames * 1000) / (now - since));
      since = now;
      frames = 0;
      state.screen = innerWidth + ' × ' + innerHeight;
      state.dpr = devicePixelRatio;
      const info = renderer?.info;
      state.calls = info?.render.drawCalls ?? info?.render.calls ?? 0;
      state.triangles = info?.render.triangles ?? 0;
      state.geometries = info?.memory.geometries ?? 0;
      state.textures = info?.memory.textures ?? 0;
      fields.forEach((field) => field.updateDisplay());
    }
    id = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(id);
    frames = 0;
    since = performance.now();
    if (!document.hidden) id = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', sync, { signal: events.signal });
  sync();
  return () => {
    events.abort();
    cancelAnimationFrame(id);
    gui.destroy();
  };
}

import * as T from 'three';
import { world } from '../three/world.js';
export async function start(options) {
  const { canvas, config, life, fail } = options;
  const { alpha, antialias } = config.renderer;
  const context = canvas.getContext('webgl2', { alpha, antialias });
  if (!context) throw Error('A WebGL 2 context is required.');
  const renderer = new T.WebGLRenderer({ canvas, context, alpha, antialias });
  life.own(() => {
    renderer.dispose();
    renderer.forceContextLoss();
  });
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      fail(Error('The WebGL context was lost. Reload to reconnect.'));
    },
    { signal: life.signal },
  );
  canvas.dataset.backend = 'webgl2';
  return world(T, renderer, options);
}

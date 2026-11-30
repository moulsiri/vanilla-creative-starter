import * as T from 'three/webgpu';
import { world } from '../three/world.js';
import { nodeObject } from '../tsl/material.js';
export async function start(options) {
  const { canvas, config, life, fail } = options;
  const { alpha, antialias, forceWebGL } = config.renderer;
  const renderer = new T.WebGPURenderer({ canvas, alpha, antialias, forceWebGL });
  await renderer.init();
  life.own(() => renderer.dispose());
  life.signal.throwIfAborted();
  renderer.onDeviceLost = () =>
    fail(Error('The graphics device was lost. Reload to reconnect.'));
  canvas.dataset.backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2';
  return world(T, renderer, { lesson: nodeObject, ...options });
}

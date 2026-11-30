import { sceneWithCamera, lightScene, basicObject } from './scene.js';
import { disposeScene } from './dispose.js';
import { watchSize } from '../../utils/size.js';
import { frames } from '../../utils/frames.js';

export async function world(
  T,
  renderer,
  { canvas, container, life, config, fail, lesson = basicObject },
) {
  const { scene, camera, resize } = sceneWithCamera(T, config.canvas.camera);
  life.own(() => disposeScene(scene));
  const light = lightScene(T, scene);
  const updates = [],
    resizers = [];
  let draw = () => renderer.render(scene, camera);
  const invalidate = frames(
    (frame) => {
      updates.forEach((update) => update(frame));
      draw(frame);
    },
    config,
    life,
    fail,
  );
  const context = {
    T,
    scene,
    camera,
    renderer,
    light,
    canvas,
    life,
    config,
    invalidate,
    onFrame(fn) {
      updates.push(fn);
    },
    onSize(fn) {
      resizers.push(fn);
    },
    setDraw(fn) {
      draw = fn;
    },
  };
  try {
    await lesson(context);
  } finally {
    // An asset may finish loading after its original scene has unmounted.
    if (life.signal.aborted) disposeScene(scene);
  }
  if (life.signal.aborted) return;
  watchSize(
    container,
    config.renderer.maxPixelRatio,
    (w, h, dpr) => {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      resize(w, h);
      resizers.forEach((fn) => fn(w, h, dpr));
      invalidate();
    },
    life,
  );
  return context;
}

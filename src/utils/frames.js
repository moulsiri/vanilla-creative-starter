import { motionQuery, reducedMotion } from './motion.js';
// In reduced motion, redraw only when invalidated (resize, pointer, asset load).
export function frames(draw, config, life, fail, continuous = true) {
  let id = 0,
    last = null,
    elapsed = 0;
  function request() {
    if (!id && !life.signal.aborted && !document.hidden) id = requestAnimationFrame(tick);
  }
  function tick(now) {
    id = 0;
    if (document.hidden || life.signal.aborted) return;
    const reduced = reducedMotion(config);
    const dt = reduced || last === null ? 0 : Math.min((now - last) / 1000, 0.1);
    last = now;
    elapsed += dt;
    try {
      draw({ dt, elapsed });
    } catch (error) {
      fail(error);
      return;
    }
    if (continuous && !reduced) request();
  }
  function sync() {
    cancelAnimationFrame(id);
    id = 0;
    last = null;
    request();
  }
  document.addEventListener('visibilitychange', sync, { signal: life.signal });
  matchMedia(motionQuery).addEventListener('change', sync, { signal: life.signal });
  life.own(() => cancelAnimationFrame(id));
  request();
  return request;
}

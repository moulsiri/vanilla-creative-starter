import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { motionQuery, reducedMotion } from '../utils/motion.js';

// With GSAP the ticker owns time. Standalone Lenis uses the browser frame clock.
export function smoothScroll({ config, gsap, ScrollTrigger }) {
  let instance,
    id = 0,
    running = true,
    dead = false;
  const query = matchMedia(motionQuery);
  const ticker = (seconds) => instance?.raf(seconds * 1000);
  function frame(ms) {
    instance.raf(ms);
    id = requestAnimationFrame(frame);
  }
  function detach() {
    cancelAnimationFrame(id);
    id = 0;
    gsap?.ticker.remove(ticker);
  }
  function sync() {
    detach();
    if (dead || reducedMotion(config)) {
      instance?.destroy();
      instance = undefined;
      return;
    }
    if (!instance) {
      instance = new Lenis({ ...config.scroll, autoRaf: false });
      if (ScrollTrigger) instance.on('scroll', ScrollTrigger.update);
    }
    if (!running) {
      instance.stop();
      return;
    }
    instance.start();
    if (document.hidden) return;
    if (gsap) {
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(ticker);
    } else id = requestAnimationFrame(frame);
  }
  query.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
  return {
    get instance() {
      return instance;
    },
    start() {
      running = true;
      sync();
    },
    stop() {
      running = false;
      sync();
    },
    destroy() {
      dead = true;
      query.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      sync();
    },
  };
}

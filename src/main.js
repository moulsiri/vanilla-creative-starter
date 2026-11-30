import '@style';
import config from './config/project.js';
import load from 'virtual:features';
import { lifetime } from './core/lifetime.js';
import { mountGraphics } from './core/graphics.js';

export async function mountApp(life) {
  const [animation, plugin, scroll] = await Promise.all([
    load.gsap?.(),
    load.scrollTrigger?.(),
    load.lenis?.(),
  ]);
  if (life.signal.aborted) return;
  const gsap = animation?.setup(plugin?.ScrollTrigger);
  if (gsap) life.own(animation.enter(gsap, document.querySelector('main'), config));
  if (scroll)
    life.own(
      scroll.smoothScroll({ config, gsap, ScrollTrigger: plugin?.ScrollTrigger }).destroy,
    );
  let graphics;
  if (load[config.graphics]) {
    const { start } = await load[config.graphics]();
    if (life.signal.aborted) return;
    graphics = await mountGraphics(
      document.querySelector(config.canvas.container),
      start,
      config,
      { signal: life.signal },
    );
    life.own(() => graphics.destroy());
  }
  if (import.meta.env.DEV && load.debug && !life.signal.aborted) {
    const { panel } = await load.debug();
    if (!life.signal.aborted) life.own(panel(graphics?.renderer));
  }
}
const life = lifetime();
mountApp(life).catch((error) => {
  void life.destroy();
  console.error(error);
});
if (import.meta.hot) import.meta.hot.dispose(() => life.destroy());
window.addEventListener(
  'pagehide',
  (event) => {
    if (!event.persisted) void life.destroy();
  },
  { signal: life.signal },
);

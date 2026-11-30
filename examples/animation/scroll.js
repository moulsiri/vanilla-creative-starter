import { ScrollTrigger } from '../../src/animations/scroll-trigger.js';
import { setup } from '../../src/animations/gsap.js';
export default function scroll({ gsap, root }) {
  setup(ScrollTrigger);
  root.classList.add('scroll-runway');
  const tiles = root.querySelector('[data-tiles]');
  // Pin the row while scroll position drives timeline progress.
  gsap.to(tiles.children, {
    rotation: 270,
    stagger: 0.12,
    scrollTrigger: { trigger: tiles, start: 'top 30%', end: '+=450', scrub: true, pin: tiles },
  });
  return () => root.classList.remove('scroll-runway');
}

import { gsap } from 'gsap';
import { motionQuery } from '../utils/motion.js';
export function setup(ScrollTrigger) {
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  return gsap;
}
export function enter(gsap, root, config) {
  const media = gsap.matchMedia();
  const query = config.animation.respectReducedMotion ? 'not all and ' + motionQuery : 'all';
  media.add(
    query,
    () => {
      gsap.from(root.querySelector('h1'), {
        y: 12,
        duration: config.animation.duration,
        ease: config.animation.ease,
        clearProps: 'transform',
      });
    },
    root,
  );
  return () => media.revert();
}

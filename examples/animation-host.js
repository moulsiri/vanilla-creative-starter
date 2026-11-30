import { setup } from '../src/animations/gsap.js';
import { motionQuery } from '../src/utils/motion.js';
export async function animationLab(stage, life, config, lesson) {
  const root = document.createElement('div');
  root.innerHTML =
    '<p data-words><span>Make</span> <span>something</span> <span>move.</span></p><div data-tiles><i data-tile></i><i data-tile></i><i data-tile></i></div>';
  stage.append(root);
  life.own(() => root.remove());
  const gsap = setup();
  const media = gsap.matchMedia();
  life.own(() => media.revert());
  media.add(
    config.animation.respectReducedMotion ? 'not all and ' + motionQuery : 'all',
    () => lesson({ gsap, root }),
    root,
  );
}

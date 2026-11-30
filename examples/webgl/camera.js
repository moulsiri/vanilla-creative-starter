import { setup } from '../../src/animations/gsap.js';
import { ScrollTrigger } from '../../src/animations/scroll-trigger.js';
import { basicObject } from '../../src/graphics/three/scene.js';
import { motionQuery } from '../../src/utils/motion.js';
export default function cameraLesson(ctx) {
  const object = basicObject(ctx),
    gsap = setup(ScrollTrigger),
    media = gsap.matchMedia();
  const stage = ctx.canvas.parentElement;
  const runway = document.createElement('div');
  runway.className = 'scroll-runway';
  stage.after(runway);
  ctx.life.own(() => runway.remove());
  media.add(
    ctx.config.animation.respectReducedMotion ? 'not all and ' + motionQuery : 'all',
    () => {
      // GSAP can tween numeric fields on ordinary Three.js objects.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 10%',
            end: '+=600',
            scrub: true,
            pin: true,
          },
        })
        .to(ctx.camera.position, { z: 3 })
        .to(object.rotation, { z: Math.PI }, 0);
    },
  );
  ctx.life.own(() => media.revert());
}

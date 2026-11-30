import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { basicObject } from '../../src/graphics/three/scene.js';
export default function post(ctx) {
  basicObject(ctx);
  const composer = new EffectComposer(ctx.renderer);
  const bloom = new UnrealBloomPass(new ctx.T.Vector2(1, 1), 0.7, 0.4, 0.4);
  const output = new OutputPass();
  composer.addPass(new RenderPass(ctx.scene, ctx.camera));
  composer.addPass(bloom);
  composer.addPass(output);
  ctx.onSize((w, h, dpr) => {
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
  });
  ctx.setDraw(({ dt }) => composer.render(dt));
  ctx.life.own(() => {
    bloom.dispose();
    output.dispose();
    composer.dispose();
  });
}

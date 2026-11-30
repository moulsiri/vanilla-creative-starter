import { pickObjects } from '../../src/graphics/three/interaction.js';
import { basicObject } from '../../src/graphics/three/scene.js';
export default function pick(ctx) {
  const object = basicObject(ctx);
  pickObjects(ctx, [object], (hit) => {
    hit.object.material.color.offsetHSL(0.18, 0, 0);
    ctx.invalidate();
  });
}

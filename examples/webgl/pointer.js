import { pointerTracker } from '../../src/graphics/three/interaction.js';
import { basicObject } from '../../src/graphics/three/scene.js';
export default function pointer(ctx) {
  const mesh = basicObject(ctx);
  pointerTracker(ctx.T, ctx.canvas, ctx.life, (p) => {
    mesh.rotation.x = p.y;
    mesh.rotation.z = p.x;
    ctx.invalidate();
  });
}

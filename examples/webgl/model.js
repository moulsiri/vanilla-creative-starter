import { loadModel, loadingManager } from '../../src/graphics/three/assets.js';
import { orbit } from '../../src/graphics/three/interaction.js';
export default async function model(ctx) {
  const manager = loadingManager(ctx.T);
  const asset = await loadModel(new URL('./prism.gltf', import.meta.url).href, { manager });
  ctx.scene.add(asset.scene);
  await orbit(ctx);
}

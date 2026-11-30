import { loadTexture } from '../../src/graphics/three/assets.js';
export default async function texture({ T, scene, onFrame }) {
  const map = await loadTexture(T, new URL('./checks.svg', import.meta.url).href);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(5, 3);
  const mesh = new T.Mesh(
    new T.SphereGeometry(1.2, 48, 32),
    new T.MeshStandardMaterial({ map, roughness: 0.6 }),
  );
  scene.add(mesh);
  onFrame(({ dt }) => {
    mesh.rotation.y += dt * 0.35;
  });
}

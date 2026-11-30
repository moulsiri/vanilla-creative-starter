import { basicObject } from '../../src/graphics/three/scene.js';
export default function shadows(ctx) {
  const { T, scene, renderer, light } = ctx;
  renderer.shadowMap.enabled = true;
  light.castShadow = true;
  basicObject(ctx).castShadow = true;
  const floor = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.MeshStandardMaterial({ color: 0x687777 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.3;
  floor.receiveShadow = true;
  scene.add(floor);
}

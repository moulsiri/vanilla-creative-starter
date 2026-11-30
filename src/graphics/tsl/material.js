import { color, mix, sin, uniform, uv } from 'three/tsl';
export function nodeObject({ T, scene, onFrame }) {
  const seconds = uniform(0);
  // A uniform belongs to the whole draw. UVs vary over the surface.
  const stripe = sin(uv().y.mul(24).add(seconds)).mul(0.5).add(0.5);
  const material = new T.MeshStandardNodeMaterial({ roughness: 0.42 });
  material.colorNode = mix(color(0x344b57), color(0xabe2c2), stripe);
  const mesh = new T.Mesh(new T.TorusKnotGeometry(0.8, 0.24, 96, 20), material);
  scene.add(mesh);
  onFrame(({ elapsed, dt }) => {
    seconds.value = elapsed;
    mesh.rotation.y += dt * 0.35;
  });
}

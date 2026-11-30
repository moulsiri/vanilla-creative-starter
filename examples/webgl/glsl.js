import vertexShader from '../../src/shaders/glsl/surface.vert.glsl?raw';
import fragmentShader from '../../src/shaders/glsl/surface.frag.glsl?raw';
export default function surface({ T, scene, onFrame }) {
  const uniforms = { uTime: { value: 0 } };
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms });
  scene.add(new T.Mesh(new T.SphereGeometry(1.2, 64, 48), material));
  onFrame(({ elapsed }) => {
    uniforms.uTime.value = elapsed;
  });
}

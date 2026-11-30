export function sceneWithCamera(T, kind = 'perspective') {
  const scene = new T.Scene();
  scene.background = new T.Color(0x191e24);
  const camera =
    kind === 'orthographic'
      ? new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 100)
      : new T.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 5);
  function resize(width, height) {
    const aspect = width / height;
    if (camera.isPerspectiveCamera) camera.aspect = aspect;
    else {
      camera.left = -2 * aspect;
      camera.right = 2 * aspect;
    }
    camera.updateProjectionMatrix();
  }
  return { scene, camera, resize };
}
export function lightScene(T, scene) {
  const fill = new T.HemisphereLight(0xfff4e1, 0x56657b, 1.7);
  const key = new T.DirectionalLight(0xfff1db, 3);
  key.position.set(3, 5, 4);
  scene.add(fill, key);
  return key;
}
export function basicObject({ T, scene, onFrame }) {
  const mesh = new T.Mesh(
    new T.TorusKnotGeometry(0.77, 0.24, 96, 16),
    new T.MeshStandardMaterial({ color: 0x9ac9bd, roughness: 0.34 }),
  );
  scene.add(mesh);
  onFrame(({ dt }) => {
    mesh.rotation.y += dt * 0.5;
  });
  return mesh;
}

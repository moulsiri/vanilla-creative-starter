// This scene owns its resources. Keep shared caches outside this ownership boundary.
export function disposeScene(scene) {
  const resources = new Set();
  const images = new Set();
  function texture(value) {
    if (!value?.isTexture) return;
    resources.add(value);
    if (typeof value.source?.data?.close === 'function') images.add(value.source.data);
  }
  texture(scene.background);
  texture(scene.environment);
  scene.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    if (object.skeleton) resources.add(object.skeleton);
    if (object.shadow) resources.add(object.shadow);
    for (const material of [].concat(object.material ?? [])) {
      resources.add(material);
      Object.values(material).forEach(texture);
      Object.values(material.uniforms ?? {}).forEach(({ value }) =>
        [].concat(value ?? []).forEach(texture),
      );
    }
  });
  resources.forEach((resource) => resource.dispose());
  images.forEach((image) => image.close());
  scene.clear();
}

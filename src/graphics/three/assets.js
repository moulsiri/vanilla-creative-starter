export function loadingManager(T, onProgress, onError) {
  const manager = new T.LoadingManager();
  manager.onProgress = onProgress;
  manager.onError = onError;
  return manager;
}
export async function loadModel(url, { manager, draco = false } = {}) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const loader = new GLTFLoader(manager);
  let decoder;
  try {
    if (draco) {
      const { createDecoder } = await import('./draco.js');
      decoder = createDecoder(manager);
      loader.setDRACOLoader(decoder);
    }
    return await loader.loadAsync(url);
  } finally {
    decoder?.dispose();
  }
}
export async function loadTexture(T, url, { manager, color = true } = {}) {
  const texture = await new T.TextureLoader(manager).loadAsync(url);
  if (color) texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
export async function loadEnvironment(T, url, manager) {
  const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js');
  const texture = await new HDRLoader(manager).loadAsync(url);
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}

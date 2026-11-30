import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js';
export function createDecoder(manager) {
  return new DRACOLoader(manager).setDecoderPath(DRACO_GLTF_CONFIG);
}

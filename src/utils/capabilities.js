// Probe on demand. Release the temporary WebGL context immediately.
export function capabilities() {
  const gl = document.createElement('canvas').getContext('webgl2');
  const webgl2 = Boolean(gl);
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return {
    webgl2,
    webgpuAPI: Boolean(navigator.gpu),
    secure: isSecureContext,
    dpr: devicePixelRatio,
  };
}
export async function measure(label, operation) {
  const start = performance.now();
  try {
    return await operation();
  } finally {
    performance.measure(label, { start, end: performance.now() });
  }
}

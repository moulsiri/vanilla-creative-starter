export async function deviceFor(canvas, life, fail, alpha = false) {
  if (!isSecureContext || !navigator.gpu)
    throw Error('Native WebGPU requires WebGPU support and HTTPS or localhost.');
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) throw Error('No WebGPU adapter is available.');
  life.signal.throwIfAborted();
  const device = await adapter.requestDevice();
  life.own(() => device.destroy());
  life.signal.throwIfAborted();
  device.lost.then((info) => {
    if (!life.signal.aborted)
      fail(Error(info.message || 'GPU device lost. Reload to reconnect.'));
  });
  device.addEventListener('uncapturederror', (event) => fail(Error(event.error.message)), {
    signal: life.signal,
  });
  const context = canvas.getContext('webgpu');
  if (!context) throw Error('WebGPU canvas creation failed.');
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: alpha ? 'premultiplied' : 'opaque' });
  life.own(() => context.unconfigure());
  return { device, context, format };
}
export function beginPass(gpu, commands) {
  return commands.beginRenderPass({
    colorAttachments: [
      {
        view: gpu.context.getCurrentTexture().createView(),
        clearValue: { r: 0.015, g: 0.023, b: 0.034, a: 1 },
        loadOp: 'clear',
        storeOp: 'store',
      },
    ],
  });
}

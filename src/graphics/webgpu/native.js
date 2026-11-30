import { deviceFor, beginPass } from './device.js';
import { watchSize } from '../../utils/size.js';
import { frames } from '../../utils/frames.js';
import shader from '../../shaders/wgsl/triangle.wgsl?raw';

async function triangle(gpu) {
  const module = gpu.device.createShaderModule({ code: shader });
  const pipeline = await gpu.device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'vertexMain' },
    fragment: { module, entryPoint: 'fragmentMain', targets: [{ format: gpu.format }] },
    primitive: { topology: 'triangle-list' },
  });
  return () => {
    const commands = gpu.device.createCommandEncoder();
    const pass = beginPass(gpu, commands);
    pass.setPipeline(pipeline);
    pass.draw(3);
    pass.end();
    gpu.device.queue.submit([commands.finish()]);
  };
}
export async function start({ canvas, container, life, config, fail, lesson = triangle }) {
  const gpu = await deviceFor(canvas, life, fail, config.renderer.alpha);
  const draw = await lesson(gpu, life);
  if (life.signal.aborted) return;
  canvas.dataset.backend = 'native-webgpu';
  const invalidate = frames(draw, config, life, fail, lesson !== triangle);
  watchSize(
    container,
    config.renderer.maxPixelRatio,
    (w, h, dpr) => {
      const limit = gpu.device.limits.maxTextureDimension2D;
      const scale = Math.min(dpr, limit / w, limit / h);
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      invalidate();
    },
    life,
  );
  return gpu;
}

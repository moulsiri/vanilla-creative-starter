import advance from '../../src/shaders/wgsl/particles.wgsl?raw';
import dots from '../../src/shaders/wgsl/dots.wgsl?raw';
import { beginPass } from '../../src/graphics/webgpu/device.js';
export default async function particles(gpu, life) {
  const { device, format } = gpu,
    count = 1024;
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++)
    data.set(
      [Math.sin(i * 738.3), Math.sin(i * 323.7), 0.1 * Math.cos(i), 0.14 * Math.sin(i)],
      i * 4,
    );
  const particles = device.createBuffer({
    size: data.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  life.own(() => particles.destroy());
  const step = device.createBuffer({
    size: 4,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  life.own(() => step.destroy());
  device.queue.writeBuffer(particles, 0, data);
  const compute = await device.createComputePipelineAsync({
    layout: 'auto',
    compute: { module: device.createShaderModule({ code: advance }), entryPoint: 'advance' },
  });
  const bindings = device.createBindGroup({
    layout: compute.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: particles } },
      { binding: 1, resource: { buffer: step } },
    ],
  });
  const shader = device.createShaderModule({ code: dots });
  const render = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: {
      module: shader,
      entryPoint: 'vertexMain',
      buffers: [
        {
          arrayStride: 16,
          stepMode: 'instance',
          attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }],
        },
      ],
    },
    fragment: { module: shader, entryPoint: 'fragmentMain', targets: [{ format }] },
    primitive: { topology: 'triangle-list' },
  });
  const delta = new Float32Array(1);
  return ({ dt }) => {
    delta[0] = dt;
    device.queue.writeBuffer(step, 0, delta);
    const commands = device.createCommandEncoder();
    const update = commands.beginComputePass();
    update.setPipeline(compute);
    update.setBindGroup(0, bindings);
    update.dispatchWorkgroups(Math.ceil(count / 64));
    update.end();
    const pass = beginPass(gpu, commands);
    pass.setPipeline(render);
    pass.setVertexBuffer(0, particles);
    pass.draw(3, count);
    pass.end();
    device.queue.submit([commands.finish()]);
  };
}

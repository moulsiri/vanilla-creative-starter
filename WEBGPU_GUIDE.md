# WebGPU guide

| Mode     | API and backend                                                     | Examples                                   |
| -------- | ------------------------------------------------------------------- | ------------------------------------------ |
| `webgl`  | Three WebGLRenderer submits WebGL 2 draws                           | Meshes, custom GLSL, post-processing       |
| `webgpu` | Three WebGPURenderer selects WebGPU or a compatible WebGL 2 backend | Lit knot and animated TSL stripes          |
| `native` | Browser WebGPU adapter, device, pipeline and command encoder        | WGSL triangle and compute-driven particles |

WebGL is a graphics API with a stateful drawing model. WebGPU makes pipelines, bindings and command submission explicit and includes compute passes. Three supplies cameras, materials and scene traversal on either of its rendering paths. Native WebGPU gives you responsibility for buffers, synchronization and the complete render pipeline.

## Three with TSL

The module imports `three/webgpu` and awaits `renderer.init()` before drawing. Adapter discovery and device creation are asynchronous. An API exposed on `navigator` alone cannot establish that initialization will succeed. The renderer's backend tells the lab which path actually ran.

`src/graphics/tsl/material.js` assigns a TSL expression to `MeshStandardNodeMaterial.colorNode`. A UV coordinate and a time uniform generate stripes. The node graph can compile to WGSL or GLSL for the supported backend. Select **Animated TSL material** and append `&backend=webgl2` to its URL to exercise the fallback. In a normal project set `renderer.forceWebGL: true` to make that choice explicit.

Use WebGL's ShaderMaterial and EffectComposer in the WebGL path. For WebGPU scenes, use node materials and renderer-compatible passes. A fallback depends on the operations the scene requires. Native WGSL pipelines and the supplied storage-buffer compute example require an actual WebGPU device. [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) · [Three Shading Language](https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language)

## Native rendering

```text
secure origin → requestAdapter() → requestDevice() → configure canvas
WGSL → shader module → async pipeline
frame → command encoder → render pass → queue.submit() → presentation
```

Read `src/graphics/webgpu/device.js` followed by `native.js`. Request the adapter first and check for a null result. Configure the context with the device and browser-preferred format. Create a reusable pipeline describing vertex input, fragment output and primitive assembly. The triangle builds its positions from the vertex index, so it needs no vertex buffer.

The canvas drawing buffer follows CSS dimensions multiplied by capped DPR, bounded by the device's texture limit. At draw time, acquire a new view of `getCurrentTexture()`. Its lifetime belongs to the current frame. A device-loss handler stops drawing, releases resources and displays a status message. Reload to request a new device. For a long-lived editor, preserve the CPU-side scene description so you can re-create its GPU state.

## Native compute

Open **Compute-driven particles**. A storage buffer contains 1,024 position/velocity pairs. Each frame writes a small delta-time uniform. Workgroups of 64 invocations run `particles.wgsl`. Each invocation updates its own particle. A later render pass reads the same allocation as per-instance vertex data and draws a small triangle for each particle. Both passes are encoded in order before one queue submission. The positions stay on the GPU between frames.

Destroy owned GPU buffers and devices on unmount and unconfigure the canvas. The render pipeline and shader modules are released through their device and normal object lifetimes. The module handles adapter absence, initialization rejection, device loss and uncaptured device errors. [WebGPU specification](https://www.w3.org/TR/webgpu/) · [MDN WebGPU API](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)

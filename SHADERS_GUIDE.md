# Shader guide

A shader runs for many inputs in parallel. A **vertex shader** transforms an input vertex into clip-space coordinates. Rasterization turns the resulting primitives into fragments and interpolates attributes across them. A **fragment shader** calculates an output such as color. A **compute shader** works on explicitly dispatched items without requiring triangles.

| Language | How this kit uses it                                                              |
| -------- | --------------------------------------------------------------------------------- |
| GLSL     | Three's WebGL ShaderMaterial accepts vertex and fragment strings                  |
| WGSL     | Native WebGPU compiles explicit vertex, fragment and compute entry points         |
| TSL      | JavaScript builds a typed node graph that Three translates for the active backend |

## GLSL

In `examples/webgl/glsl.js`, Vite imports the files in `src/shaders/glsl/` with `?raw`. The vertex stage projects a 3D position and passes UV coordinates to the fragment stage. The fragment stage mixes two colors using a sine wave. Three provides matrices and geometry attributes to ShaderMaterial. The output includes the renderer's tone-mapping and color-space conversion chunks.

```js
import fragmentShader from './surface.frag.glsl?raw';
material.uniforms.uTime.value = elapsedSeconds;
```

Change the multiplier on `vUv.y` to change stripe density. A uniform is shared across the draw. A varying changes over the surface.

## WGSL

Read `triangle.wgsl` first. `@builtin(vertex_index)` identifies a triangle corner. A structure carries clip position and a color through the pipeline, and `@location(0)` connects the interpolated color to the fragment stage. For compute, compare the WGSL bindings in `particles.wgsl` with the bind group in `examples/native/compute.js`. Buffer usage flags and element layout must agree with how the shaders access the buffer.

## TSL

```js
import { sin, uniform, uv } from 'three/tsl';
const phase = uniform(0);
const bands = sin(uv().y.mul(24).add(phase)).mul(0.5).add(0.5);
```

These JavaScript operations describe a GPU expression. Updating `phase.value` changes a uniform without rebuilding the material. The full example connects bands to two colors. Pause with reduced motion or force the Three renderer's WebGL 2 backend to inspect the same pattern.

To diagnose a blank surface, first output a constant high-contrast color, then add attributes and uniforms one at a time. Inspect shader compiler line numbers and pipeline validation messages in the browser console. [Three ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) · [WGSL specification](https://www.w3.org/TR/WGSL/) · [TSL reference](https://threejs.org/docs/pages/TSL.html)

# Three.js guide

Set `graphics: 'webgl'` to render the built-in object in the selected container. The full kit also offers `npm run labs` for individual experiments. Choose **Load a glTF model** and drag to orbit the bundled mesh, or choose **Raycasting** and click the knot to change its color.

## From a scene to pixels

```text
scene graph → world transforms → camera view + projection
geometry + material → GPU vertices → triangles → fragments → framebuffer → canvas
```

A scene contains objects and their parent-child transforms. Geometry stores positions, normals, UV coordinates and sometimes indices. A material decides how a surface responds to lights or supplies a shader. A mesh pairs geometry with a material. A perspective camera makes distant objects smaller. An orthographic camera keeps a constant scale, which is helpful for product layouts and diagrams. The renderer translates the scene into GPU commands.

The CPU handles input, layout, scene changes and command submission. The GPU processes many vertices and fragments in parallel. Thousands of meshes can be expensive even with few triangles each because the CPU must submit many draws. Use instanced meshes or combine static geometry where appropriate.

## Assemble a scene

`src/graphics/webgl/start.js` acquires a WebGL 2 context. `world.js` owns the scene, camera, container observer, frame scheduling and disposal. A lesson receives a context from that function. In `src/main.js`, pass your own lesson in the fourth argument to `mountGraphics`.

```js
const graphics = await mountGraphics(container, start, config, {
  lesson({ T, scene, onFrame }) {
    const mesh = new T.Mesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshStandardMaterial({ color: 0x86b9ab }),
    );
    scene.add(mesh);
    onFrame(({ dt }) => {
      mesh.rotation.y += dt;
    });
  },
});
life.own(() => graphics.destroy());
```

The context passes the active Three namespace into shared helpers. The WebGL backend imports `three`. The WebGPU backend imports `three/webgpu`. Keep renderer-specific dependencies in their corresponding feature or lesson. The single-backend WebGPU build aliases add-ons' bare Three import to the WebGPU entry.

## Reusable tools

| File in `src/graphics/three/` | Use                                                                                     |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `scene.js`                    | Choose a camera, light the scene, or add a rotating knot                                |
| `world.js`                    | Register `onFrame`, `onSize`, `invalidate` and a custom `setDraw`                       |
| `interaction.js`              | Normalize pointer positions against the canvas bounds, raycast, or attach OrbitControls |
| `assets.js`                   | Create a loading manager, load textures, HDR environments and glTF/GLB                  |
| `draco.js`                    | Load the package's local glTF decoder when requested                                    |
| `dispose.js`                  | Release scene-owned geometry, materials, textures, skeletons, shadows and image bitmaps |

The camera and drawing buffer follow the container's actual dimensions using ResizeObserver. For a fullscreen scene, give the container `height: 100svh`. For an embedded viewer, try `aspect-ratio: 4 / 3; height: auto`. The pointer coordinates are relative to that element, so embedded scenes can use the same raycaster as fullscreen scenes.

## Work with assets

```js
const manager = loadingManager(T, (url, done, total) => console.log(done, '/', total, url));
const { scene: model } = await loadModel(modelURL, { manager, draco: true });
scene.add(model);
scene.environment = await loadEnvironment(T, hdrURL, manager);
const albedo = await loadTexture(T, textureURL, { manager });
```

A GLB packages a glTF scene and its binary data together. Keep external buffers and texture paths intact for a multi-file glTF. Use Draco when saved transfer size justifies decoder cost. Simplify distant meshes and size textures to displayed detail. Mark color textures as sRGB. Pass `color: false` for numeric data such as a normal or roughness map. Environment lighting can add reflections without many extra lights. Progress counts completed resources and can change as a model discovers more dependencies.

Use `examples/webgl/` to explore shadows, texture maps, point clouds, pointer input, camera movement, shader materials and EffectComposer. The post-processing example resizes and disposes its own intermediate render targets. Reduce DPR or disable costly passes first when profiling GPU frame time.

Unmount stops scheduling and releases resources. The scene disposer assumes ownership of objects attached to its scene. Give shared caches their own lifetime. Register controls, external render targets and allocations held outside the scene with `life.own()`. [Three.js documentation](https://threejs.org/docs/) · [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) · [DRACOLoader](https://threejs.org/docs/pages/DRACOLoader.html)

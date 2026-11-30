# Troubleshooting and verification

| Symptom                                            | Inspect and recover                                                                                                                                   |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite or ESLint reports an unsupported Node version | Check `node -v`. Use Node 24 LTS and install with `npm ci`.                                                                                           |
| Missing feature support during Vite startup        | Check the config, module file and package manifest together. Restore the files and versions listed in PROJECT_GENERATOR_GUIDE.md.                     |
| ScrollTrigger cannot start                         | Enable both GSAP and ScrollTrigger. For GSAP alone, disable the plugin.                                                                               |
| Scrolling feels too fast or jumps                  | Look for a second Lenis instance, `autoRaf: true` or an extra ticker callback. Check OS reduced-motion settings.                                      |
| Anchors land incorrectly after loading             | Reserve image dimensions and refresh ScrollTrigger once after layout settles.                                                                         |
| Unexpected reset or missing utility class          | Check the selected style entry and Tailwind source paths. Use complete class names in source files.                                                   |
| Blank or tiny canvas                               | Give its container an explicit size. Inspect the inline graphics status, near/far camera planes, lighting and dev console.                            |
| WebGPU unavailable                                 | Use HTTPS or localhost. Check whether an adapter can actually be acquired. Try the TSL lesson with `backend=webgl2` for a compatible fallback.        |
| Context or device lost                             | The feature releases its resources and displays a message. Reload after the device becomes available again.                                           |
| GPU memory grows on repeated mounting              | Check custom textures, render targets, listeners and callbacks. Compare after several mount/unmount cycles. Driver caches can outlive a single scene. |
| Example URL absent in an application build         | Start `npm run labs` or serve `dist-labs/` after `npm run build:labs`. The normal deployment uses `dist/`.                                            |
| Generator refuses a destination                    | Choose a fresh name under a directory outside the template. Run the full kit's generator for a preset with omitted modules.                           |
| A generated install failed                         | Keep the generated sources, check registry access and free space, then run `npm ci` in the reported project.                                          |

## Repeat the checks

Build the application and labs separately. Inspect `dist/.vite/manifest.json` and the browser Network panel with cache disabled. On a graphics-free page, check for the absence of Three, renderer chunks, decoders, shader assets and debug GUI code.

Visit each lesson, unmount, then mount again. Resize the viewport, emulate reduced motion and scroll using a fragment link. Run **Animated TSL material** on its selected backend and again with `&backend=webgl2`. Test **Native render pipeline** and **Compute-driven particles** on a secure origin. A fallback message exercises the unsupported path. Confirm actual drawing separately on a working adapter.

## Verification record

Tested on Linux on 30 November 2026 with Node 24.14.1, npm 11.11.0 and Chrome 158.0.8127.36. The manifest and lockfile pin Vite 8.4.0, Three 0.187.0, GSAP 3.15.1, Lenis 1.3.29 and Tailwind 4.3.5.

| Check                   | Observed result                                                                                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installation and builds | Full application and reference build passed. All six presets and three additional projects passed isolated installation, lint, format checks, application builds and applicable lab builds.                                                                                           |
| Generator               | Exercised all interactive prompts. Skipping installation produced a pruned lockfile with an empty npm cache. Existing targets and ScrollTrigger without GSAP were rejected.                                                                                                           |
| Styles                  | CSS, SCSS and Tailwind builds rendered the starter and its anchors. The SCSS build emitted its breakpoint helper, and Tailwind's stylesheet was confined to Tailwind mode.                                                                                                            |
| Minimal bundle          | One 2,694-byte JavaScript asset before compression and one stylesheet. No runtime dependencies. Three, GSAP, Lenis, Sass, Tailwind and lil-gui were absent from the project's lockfile and installed modules.                                                                         |
| Animation and scrolling | GSAP tweens, timelines, text, matchMedia and ScrollTrigger lessons ran. Verified anchor navigation, standalone Lenis and GSAP ticker paths, stop/resume/destroy, and live reduced-motion changes.                                                                                     |
| Graphics                | All 19 lessons mounted and unmounted in Chrome in development and from the compiled labs. Canvas captures showed WebGL meshes, glTF, GLSL, post-processing, WebGPU/TSL, a native triangle and moving compute particles.                                                               |
| Fallback and teardown   | Forced WebGL 2 and automatic fallback with the WebGPU API unavailable rendered the TSL surface. Native mode showed its inline status when unavailable. Destroying a native device stopped drawing and displayed the loss message. WebGL geometry counts returned to zero on teardown. |
| Layout and diagnostics  | Checked 390px and 960px viewports and a simulated DPR of 2.5 capped at 2. Reduced-motion canvas captures were stable. The development GUI mounted and disposed. The production browser runs completed without page or console errors.                                                 |

Chrome's default headless configuration reported no usable WebGPU adapter. The successful WebGPU runs used Chrome's SwiftShader software adapter with Vulkan enabled on localhost. These runs verified shader compilation, submission and visible output. Physical GPU performance, vendor-specific drivers and real mobile touch hardware remain unverified.

To reproduce the project build matrix, run `npm run verify:presets` in the complete kit. To keep the temporary projects for inspection, run `KEEP_FIXTURES=1 npm run verify:presets`. For a hardware check, open labs in a browser with a hardware-backed adapter, inspect the reported backend and compare frame timings on the target device.

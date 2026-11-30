# Project generator guide

From the complete, installed kit, run `npm run create-project`. Choose a preset, then override any individual choice. Destination means the parent directory. A name of `motion-study` and a destination of `../sketches` create `../sketches/motion-study`. Relative paths start in the directory where the command runs. The CLI reserves a fresh directory and rejects an existing name. If installation fails, it reports the generated directory so you can inspect it and retry `npm ci`.

| Preset         | Starting choices                                                             |
| -------------- | ---------------------------------------------------------------------------- |
| `minimal`      | CSS and vanilla modules                                                      |
| `animation`    | GSAP and animation lessons                                                   |
| `storytelling` | GSAP, ScrollTrigger, Lenis and scroll lessons                                |
| `three`        | WebGL, shaders and lessons                                                   |
| `webgpu`       | Three WebGPURenderer, TSL, shaders and lessons                               |
| `complete`     | Animation, scrolling, all graphics sources, shaders, debug tools and lessons |

`graphics=all` copies the three backends but starts the main page with `graphics: 'none'`. The debug choice includes the library and source. Activate the panel with `debug: true`. Shader examples include source text even if you choose no renderer. Native graphics always retains its required triangle shader, and Three WebGPU retains its basic TSL material. Choosing a stylesheet installs only its required compiler/plugin. Choose WebGL or WebGPU plus ScrollTrigger and examples to explore the applicable lessons in the picker.

## Repeat a configuration

```sh
npm run create-project -- --yes --preset minimal --name scroll-notes --dest ../sketches \
  --style scss --gsap yes --scrollTrigger yes --lenis yes --examples yes --install no
```

Use `--yes` to accept defaults for unspecified questions. Values for `--style` are `css`, `scss` and `tailwind`. Graphics choices are `none`, `webgl`, `webgpu`, `native` and `all`. Boolean options take `yes` or `no`. Run `npm run create-project -- --help` for option names. Each selection gets exact versions from the template's package manifest and an npm-pruned lockfile. Skipping dependency installation still creates the lock offline. An initial install may need npm registry access.

## Add support to an existing project

In the complete kit you can change config switches directly. In a generated project, restore source paths from the full kit first and install the matching package versions from its `package.json`. This keeps your own HTML, styles, config and source intact. The generated project can in turn generate a subset of the sources it contains.

| Support               | Restore from the kit                                                                | Install in the project                                             |
| --------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Plain CSS             | `src/styles/css/index.css`                                                          | Built in                                                           |
| SCSS                  | `src/styles/scss/`                                                                  | `sass` as a dev dependency                                         |
| Tailwind              | `src/styles/tailwind/`                                                              | `tailwindcss` and `@tailwindcss/vite` as dev dependencies          |
| GSAP or ScrollTrigger | `src/animations/gsap.js`, optionally `scroll-trigger.js`, and `src/utils/motion.js` | `gsap`                                                             |
| Lenis                 | `src/animations/scroll.js` and `src/utils/motion.js`                                | `lenis`                                                            |
| All graphics          | `src/graphics/`, `src/shaders/`, `src/utils/{frames,size,motion}.js`                | `three` for either Three renderer. Native WebGPU uses browser APIs |
| Debugging             | `src/debug/` and `src/utils/capabilities.js`                                        | `lil-gui` as a dev dependency                                      |

To add GSAP to a CSS-only sibling project, run these commands in the generated project.

```sh
mkdir -p src/animations src/utils
cp -n ../vanilla-creative-starter/src/animations/gsap.js src/animations/
cp -n ../vanilla-creative-starter/src/utils/motion.js src/utils/
npm install --save-exact gsap@3.15.1
```

Set `gsap: true`, leave `scrollTrigger: false` for this example, and restart the dev server. To restore a lesson, copy its file and assets plus the shared lab HTML, JS and CSS. For animation lessons include the animation host. The catalog discovers the restored files. If the original selection had no examples, copy the `labs` and `build:labs` scripts from this kit's manifest. Run lint and build, then keep the updated lockfile with the project.

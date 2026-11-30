# Developer guide

## Follow the first page load

The browser parses `index.html`, then follows its module script to `src/main.js`. An ES module has its own scope. `export` exposes a binding and `import` names the bindings a caller uses. A static import becomes part of the module's dependency graph. `await import('./feature.js')` returns a promise and lets the browser fetch code when a feature needs it.

Vite serves modules on demand during development and updates edited modules through HMR. During a production build it resolves npm imports, compiles the selected stylesheet, removes unused exports where possible, and writes hashed assets. The HTML entry points to those assets. [Vite guide](https://vite.dev/guide/)

```text
src/config/project.js → vite.config.js
                         ├── @style → exactly one stylesheet entry
                         └── virtual:features → selected literal import functions
index.html → main.js → mountApp → animation / scrolling / selected renderer
examples/index.html → lab.js → selected lesson + its renderer (labs mode)
```

`scripts/features.js` creates a small virtual ES module at build time. A disabled capability contributes no import expression, so bundling works even when that package is absent. The development panel also requires a development server. Lab entries use a separate build graph and output directory. The production manifest at `dist/.vite/manifest.json` shows reachable entries and dynamic imports.

## Project map

| Path                                                        | Ownership                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| `src/config/project.js`                                     | The choices for this application                                    |
| `src/core/`                                                 | App lifetimes and user-visible graphics failures                    |
| `src/components/`                                           | Replaceable starter page styling and future UI components           |
| `src/animations/`                                           | GSAP setup, ScrollTrigger registration and Lenis clock ownership    |
| `src/styles/{css,scss,tailwind}/`                           | Alternative style entry points                                      |
| `src/graphics/{three,webgl,webgpu,tsl}/`                    | Shared scene tools, backends, device setup and node material        |
| `src/shaders/{glsl,wgsl}/`                                  | Source strings imported using Vite's `?raw` suffix                  |
| `src/utils/`, `src/debug/`                                  | Frame scheduling, resizing, diagnostics and optional GUI            |
| `public/assets/{images,videos,fonts,textures,models,hdri}/` | Files copied verbatim into the build                                |
| `examples/`                                                 | Individual learning modules plus local sample assets                |
| `scripts/`                                                  | Build-time feature selection, lesson catalog, presets and generator |
| `.vscode/`                                                  | Formatting and extension suggestions                                |

Generated projects carry the subset they requested. Put assets used only by a learning example beside its module and reference them with `new URL('./file.ext', import.meta.url)`. Files in `public/` are always copied. Use `import.meta.env.BASE_URL + 'assets/models/scene.glb'` for public assets behind a deployment subpath.

## Configure a project

| Setting                 | When to use it                                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------------------------- |
| `style`                 | Choose `css`, `scss` or `tailwind`                                                                       |
| `gsap`, `scrollTrigger` | Enable tweening and, independently, the GSAP scroll plugin. ScrollTrigger requires GSAP                  |
| `lenis`, `scroll`       | Enable smooth scrolling and tune anchors, interpolation and input handling                               |
| `graphics`              | Choose `none`, `webgl`, `webgpu` or `native`                                                             |
| `animation`             | Adjust entrance duration, easing and respect for the user's motion preference                            |
| `renderer`              | Control antialiasing and alpha where the backend supports them, cap DPR, or force Three's WebGL fallback |
| `canvas`                | Set the container selector, accessible label and perspective/orthographic camera                         |
| `debug`                 | Show the optional development panel when its source and package are installed                            |

The native sample uses a single-sampled pipeline. For native multisampling, create a multisampled texture and resolve into the canvas. The shared antialias switch applies to Three renderers. With a graphics mode selected, the default container appears in the Workspace section. Point the selector at a different element and give it an explicit CSS height for a hero or product viewer.

A practical combination for a scroll story is `gsap: true`, `scrollTrigger: true`, `lenis: true`, `graphics: 'none'`. For a native experiment set those three animation flags to false and `graphics: 'native'`. Config edits restart the Vite graph. Refresh an open tab if an old HMR session has pending work.

## Choose styling

- **CSS** loads `styles/css/index.css`. Change the color, type and spacing custom properties in `base.css`. Use `.stack`, `.container` or the accessible `.sr-only` helper. The commented WOFF2 registration shows how to use a local font.
- **SCSS** compiles `styles/scss/index.scss`. `@use 'tokens'` exposes namespaced variables. `@include mixins.wide { ... }` emits a minimum-width media query. Sass variables resolve at build time, while CSS custom properties remain editable in the browser. [Sass modules](https://sass-lang.com/documentation/at-rules/use/)
- **Tailwind** loads the official `@tailwindcss/vite` plugin and `styles/tailwind/index.css` only for this mode. `@import 'tailwindcss'` brings in its theme, utilities and Preflight. Try `class="grid gap-4 md:grid-cols-2"` in the HTML. Add `@source` paths when components live outside the declared sources. [Tailwind Vite installation](https://tailwindcss.com/docs/installation/using-vite)

All three entries share foundation and starter page rules. Remove the starter component import to begin a different layout. The production entry imports `@style` once.

## Own your additions

For a small component, export a function that receives a root element and returns its cleanup. Register the cleanup with `life.own(...)` or use `{signal: life.signal}` for DOM listeners. A feature owns the resources it creates, including observers and pending animation frames. An asynchronous setup must check the signal after awaiting external work if teardown can run during the wait.

When adding a library, install it in the project that uses it. Use `npm install --save-exact package-name` for runtime code and `npm install -D --save-exact package-name` for build tools. Import it in the owning module. For a new optional feature, add a config key, a literal entry in the feature map, and a generator selection before using it from `mountApp`. Use the `@` alias for modules under `src`.

## Measure and ship

A DPR of 2 makes four times as many pixels as a DPR of 1 at the same CSS size. Start with the cap in the config. Open the debug panel to compare FPS, draw calls and texture/geometry counts while changing one variable. Browser performance recordings separate long JavaScript tasks from rendering and layout. Use `await measure('first-model', () => loadModel(url))` from `src/utils/capabilities.js`, then inspect the Performance panel's User Timing lane. The debug probe creates and releases a temporary WebGL context.

Run `npm ci`, `npm run lint`, `npm run format:check` and `npm run build`. Verify with `npm run preview`. Upload the contents of `dist/` to a static host when ready. Relative build URLs allow subdirectory hosting. Serve native WebGPU over HTTPS or localhost. Use short-lived caching for HTML and long-lived caching for hashed assets. [Vite static deployment](https://vite.dev/guide/static-deploy.html)

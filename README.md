# Vanilla Creative Starter

A local Vite toolkit for building creative websites with ES modules. The full kit opens on a scrollable HTML page with plain CSS, GSAP, ScrollTrigger and Lenis. Graphics and debugging start switched off. Generated projects use the choices you make in the generator.

## Start here

Use Node 24 LTS or Node 22.13+ from the 22.x line. Run these commands inside the kit directory.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Edit `index.html` for content, `src/components/starter.css` for the disposable starter layout, and `src/config/project.js` for features. Follow the Workspace link to test scrolling. The skip link and regular anchors also work with JavaScript disabled.

## Make a project

```sh
npm run create-project
# Or create a CSS-only sibling without answering prompts
npm run create-project -- --yes --preset minimal --name first-sketch --dest .. --install no
```

Each project owns its files, package manifest and lockfile. Run `npm ci` inside it if you skipped installation. Keep this complete kit as the source for future projects. See [the generator guide](PROJECT_GENERATOR_GUIDE.md).

## Explore one example

```sh
npm run labs
```

If the development server is running, stop it before starting labs mode. Choose a lesson at `/examples/`. Each example has its own URL, source file, and Mount/Unmount control. Try `?demo=nodes` for TSL, `?demo=nodes&backend=webgl2` for the WebGL 2 backend, and `?demo=compute` for native GPU particles. A generated project's picker contains its selected examples.

## Commands

| Command                                   | Purpose                                                         |
| ----------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                             | Start Vite and watch edits                                      |
| `npm run build`                           | Build the configured application into `dist/`                   |
| `npm run preview`                         | Serve that production output locally                            |
| `npm run labs` / `npm run build:labs`     | Develop examples or build them into `dist-labs/`, when included |
| `npm run lint` / `npm run lint:fix`       | Check JavaScript or apply safe ESLint fixes                     |
| `npm run format` / `npm run format:check` | Format files or check formatting                                |
| `npm run create-project`                  | Generate a new independent project                              |

## Learning guides

- Start with the [developer guide](DEVELOPER_GUIDE.md) for architecture, styling, configuration, deployment and performance.
- Learn animation ownership and scroll timing in the [GSAP guide](GSAP_GUIDE.md) and [smooth scroll guide](SMOOTH_SCROLL_GUIDE.md).
- Build a scene with the [Three.js guide](THREEJS_GUIDE.md), then explore the [WebGPU guide](WEBGPU_GUIDE.md) and [shader guide](SHADERS_GUIDE.md).
- See [troubleshooting and verification](TROUBLESHOOTING.md) for failure recovery and test coverage. [AGENTS.md](AGENTS.md) describes maintenance conventions.

The complete kit includes `npm run verify:presets` to generate, install and build all six presets plus three custom configurations in temporary directories. See the [verification record](TROUBLESHOOTING.md#verification-record) for the browser and GPU results.

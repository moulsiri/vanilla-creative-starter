# Maintaining this kit

- Run commands from this directory. The full kit and each generated project own their own package manifest and lockfile.
- Keep the default page semantic, scrollable and usable without graphics. Maintain the feature selection in `src/config/project.js` and the build-time import map in `scripts/features.js`.
- Keep lesson code under `examples/`. Add a catalog entry in `scripts/lessons.js` and mirror its file and dependency needs in the generator. The default production build uses only `index.html`.
- Register cleanup where a resource is created. Make unmount idempotent. Check reduced motion, tab visibility, container resize and device loss for rendering changes.
- Use current Three entry points for the selected renderer. Native examples should only import browser-facing modules and WGSL assets.
- Before releasing a change run format checks, lint, the application build and the labs build. Smoke-test a minimal generated project using its own installed dependencies, plus any presets affected by the change.
- Keep release and deployment decisions with the project owner.

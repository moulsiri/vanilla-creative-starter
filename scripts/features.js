import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const styleFiles = {
  css: 'css/index.css',
  scss: 'scss/index.scss',
  tailwind: 'tailwind/index.css',
};
export const graphicsFiles = {
  webgl: 'graphics/webgl/start.js',
  webgpu: 'graphics/webgpu/three.js',
  native: 'graphics/webgpu/native.js',
};
const imports = {
  gsap: 'animations/gsap.js',
  scrollTrigger: 'animations/scroll-trigger.js',
  lenis: 'animations/scroll.js',
  debug: 'debug/panel.js',
  ...graphicsFiles,
};

export function projectFeatures(root, config, dev) {
  const has = (file) => existsSync(resolve(root, 'src', file));
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json')));
  const installed = { ...pkg.dependencies, ...pkg.devDependencies };
  if (!Object.hasOwn(styleFiles, config.style))
    throw Error('Choose css, scss or tailwind for style.');
  if (config.graphics !== 'none' && !Object.hasOwn(graphicsFiles, config.graphics))
    throw Error('Unknown graphics mode.');
  if (config.scrollTrigger && !config.gsap)
    throw Error('ScrollTrigger needs GSAP. Enable GSAP or turn off scrollTrigger.');
  if (!Number.isFinite(config.renderer.maxPixelRatio) || config.renderer.maxPixelRatio <= 0)
    throw Error('maxPixelRatio must be positive.');
  if (
    !['perspective', 'orthographic'].includes(config.canvas.camera) ||
    !config.canvas.container
  )
    throw Error('Check the camera and canvas container settings.');
  const packages = {
    gsap: 'gsap',
    scrollTrigger: 'gsap',
    lenis: 'lenis',
    debug: 'lil-gui',
    webgl: 'three',
    webgpu: 'three',
    scss: 'sass',
    tailwind: '@tailwindcss/vite',
  };
  const selected = Object.keys(imports).filter((key) =>
    key in graphicsFiles ? key === config.graphics : config[key] && (key !== 'debug' || dev),
  );
  for (const key of [...selected, config.style]) {
    if (
      (packages[key] && !installed[packages[key]]) ||
      !has(imports[key] ?? 'styles/' + styleFiles[key])
    ) {
      throw Error('Missing ' + key + ' support. See PROJECT_GENERATOR_GUIDE.md to add it.');
    }
  }
  // Vite sees literal imports for enabled features only. Disabled packages can be absent.
  return (
    'export default {' +
    selected
      .map((key) => JSON.stringify(key) + ': () => import("/src/' + imports[key] + '")')
      .join(',') +
    '}'
  );
}

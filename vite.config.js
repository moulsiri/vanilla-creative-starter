import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { labPlugin } from './scripts/lab-plugin.js';
import config from './src/config/project.js';
import { projectFeatures, styleFiles } from './scripts/features.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const file = (path) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig(async ({ command, mode }) => {
  const labs = mode === 'labs';
  if (labs && !existsSync(file('./examples/index.html')))
    throw Error('This project has no learning examples.');
  const features = projectFeatures(root, config, command === 'serve');
  const plugins = [
    {
      name: 'selected-features',
      resolveId(id) {
        if (id === 'virtual:features') return '\0' + id;
      },
      load(id) {
        if (id === '\0virtual:features') return features;
      },
    },
  ];
  if (labs) plugins.push(labPlugin(root));
  if (config.style === 'tailwind') {
    const { default: tailwind } = await import('@tailwindcss/vite');
    plugins.push(tailwind());
  }
  const alias = [
    { find: '@style', replacement: file('./src/styles/' + styleFiles[config.style]) },
    { find: '@', replacement: file('./src') },
  ];
  // Add-ons importing "three" share the WebGPU entry in a WebGPU-only application.
  if (!labs && config.graphics === 'webgpu')
    alias.unshift({ find: /^three$/, replacement: 'three/webgpu' });
  return {
    base: './',
    plugins,
    resolve: { alias, dedupe: ['three'] },
    optimizeDeps: { exclude: ['three', 'three/webgpu', 'three/tsl'] },
    build: {
      manifest: true,
      rolldownOptions: { input: labs ? file('./examples/index.html') : file('./index.html') },
    },
  };
});

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { lessons } from './lessons.js';
import { graphicsFiles } from './features.js';
export function labPlugin(root) {
  const has = (file) => existsSync(resolve(root, file));
  const available = lessons.filter((item) => has(item.file));
  const groups = new Set(available.map((item) => item.group));
  return {
    name: 'reference-catalog',
    resolveId(id) {
      if (id === 'virtual:labs') return '\0' + id;
    },
    load(id) {
      if (id !== '\0virtual:labs') return;
      const entries = available.map(
        (item) => '{...' + JSON.stringify(item) + ',load:()=>import("/' + item.file + '")}',
      );
      const renderers = Object.entries(graphicsFiles)
        .filter(([key]) => groups.has(key))
        .map(([key, file]) => key + ':()=>import("/src/' + file + '")');
      return (
        'export const catalog=[' +
        entries.join(',') +
        '];export const renderers={' +
        renderers.join(',') +
        '};export const loadAnimationHost=' +
        (groups.has('animation') ? '()=>import("/examples/animation-host.js")' : 'undefined') +
        ';'
      );
    },
  };
}

import { constants } from 'node:fs';
import { access, copyFile, cp, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { styleFiles, graphicsFiles } from './features.js';
import baseConfig from '../src/config/project.js';
import { format } from 'prettier';
import { lessons } from './lessons.js';

const source = fileURLToPath(new URL('../', import.meta.url));
const readJSON = async (file) => JSON.parse(await readFile(join(source, file), 'utf8'));
const encode = (obj) => JSON.stringify(obj, null, 2) + '\n';
const isInside = (parent, child) => {
  const rel = relative(parent, child);
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
};
const docs = [
  'README',
  'DEVELOPER_GUIDE',
  'GSAP_GUIDE',
  'SMOOTH_SCROLL_GUIDE',
  'THREEJS_GUIDE',
  'WEBGPU_GUIDE',
  'SHADERS_GUIDE',
  'PROJECT_GENERATOR_GUIDE',
  'TROUBLESHOOTING',
  'AGENTS',
];
function selection(opts) {
  if (!Object.hasOwn(styleFiles, opts.style)) throw Error('Unknown stylesheet selection.');
  if (!['none', 'all', ...Object.keys(graphicsFiles)].includes(opts.graphics))
    throw Error('Unknown graphics selection.');
  if (opts.scrollTrigger && !opts.gsap) throw Error('ScrollTrigger requires GSAP.');
  const modes = opts.graphics === 'all' ? Object.keys(graphicsFiles) : [opts.graphics];
  const hasThree = modes.some((mode) => mode === 'webgl' || mode === 'webgpu');
  const files = [
    'index.html',
    'vite.config.js',
    'eslint.config.js',
    '.editorconfig',
    '.prettierrc.json',
    '.prettierignore',
    '.gitignore',
    '.vscode',
    'scripts',
    'src/main.js',
    'src/config/project.js',
    'src/core',
    'src/components',
    'src/styles/css/base.css',
    'src/styles/' + styleFiles[opts.style],
    'public/favicon.svg',
    ...docs.map((name) => name + '.md'),
  ];
  const dev = ['vite', 'eslint', '@eslint/js', 'globals', 'prettier'],
    deps = [];
  if (opts.style === 'scss') {
    dev.push('sass');
    files.push('src/styles/scss/_tokens.scss', 'src/styles/scss/_mixins.scss');
  }
  if (opts.style === 'tailwind') dev.push('tailwindcss', '@tailwindcss/vite');
  if (opts.gsap) {
    deps.push('gsap');
    files.push('src/animations/gsap.js');
  }
  if (opts.scrollTrigger) files.push('src/animations/scroll-trigger.js');
  if (opts.lenis) {
    deps.push('lenis');
    files.push('src/animations/scroll.js');
  }
  if (opts.debug) {
    dev.push('lil-gui');
    files.push('src/debug', 'src/utils/capabilities.js');
  }
  if (opts.gsap || opts.lenis || modes.some((mode) => mode !== 'none'))
    files.push('src/utils/motion.js');
  if (modes.some((mode) => mode !== 'none'))
    files.push('src/utils/frames.js', 'src/utils/size.js');
  if (hasThree) {
    deps.push('three');
    files.push('src/graphics/three');
  }
  if (modes.includes('webgl')) files.push('src/graphics/webgl');
  if (modes.includes('webgpu')) files.push('src/graphics/webgpu/three.js', 'src/graphics/tsl');
  if (modes.includes('native'))
    files.push(
      'src/graphics/webgpu/device.js',
      'src/graphics/webgpu/native.js',
      'src/shaders/wgsl/triangle.wgsl',
    );
  if (opts.shaders) files.push('src/shaders/glsl', 'src/shaders/wgsl');
  const selected = lessons.filter((item) => {
    if (item.needs === 'shader' ? !opts.shaders : !opts.examples) return false;
    if (item.needs === 'scrollTrigger' && !opts.scrollTrigger) return false;
    return item.group === 'animation' ? opts.gsap : modes.includes(item.group);
  });
  if (selected.length)
    files.push(
      'examples/index.html',
      'examples/lab.css',
      'examples/lab.js',
      ...selected.map((item) => item.file),
    );
  if (selected.some((item) => item.group === 'animation'))
    files.push('examples/animation-host.js');
  if (selected.some((item) => item.id === 'texture')) files.push('examples/webgl/checks.svg');
  if (selected.some((item) => item.id === 'model')) files.push('examples/webgl/prism.gltf');
  // A shader folder may also contain the required native triangle. Copy each path once.
  const paths = [...new Set(files)].filter(
    (file) => !files.some((parent) => file.startsWith(parent + '/')),
  );
  return { paths, dev, deps, hasLabs: selected.length > 0 };
}
export async function generate({ name, dest, install, ...opts }) {
  if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(name))
    throw Error('Use a lowercase project name with digits or hyphens, up to 100 characters.');
  const { paths, dev, deps, hasLabs } = selection(opts);
  const pkg = await readJSON('package.json');
  function pick(group, keys) {
    return Object.fromEntries(
      keys.map((key) => {
        if (!pkg[group]?.[key])
          throw Error(
            key +
              ' is missing from this template. Generate this selection from the complete kit.',
          );
        return [key, pkg[group][key]];
      }),
    );
  }
  const dependencies = pick('dependencies', deps),
    devDependencies = pick('devDependencies', dev);
  for (const file of paths) {
    try {
      await access(join(source, file));
    } catch {
      throw Error('Missing ' + file + '. Use the complete kit as the generator source.');
    }
  }
  const parent = resolve(dest);
  if (isInside(source, parent))
    throw Error('Choose a destination outside the template directory.');
  await mkdir(parent, { recursive: true });
  const target = join(await realpath(parent), name);
  if (isInside(await realpath(source), target))
    throw Error('The destination resolves inside the template.');
  // Exclusive directory creation also protects against two generators racing.
  await mkdir(target);
  try {
    for (const file of paths) {
      await mkdir(dirname(join(target, file)), { recursive: true });
      await cp(join(source, file), join(target, file), {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
    }
    for (const dir of ['images', 'videos', 'fonts', 'textures', 'models', 'hdri']) {
      await mkdir(join(target, 'public/assets', dir), { recursive: true });
      await writeFile(join(target, 'public/assets', dir, '.gitkeep'), '');
    }
    const scripts = { ...pkg.scripts };
    delete scripts['verify:presets'];
    if (!hasLabs) {
      delete scripts.labs;
      delete scripts['build:labs'];
    }
    const manifest = { ...pkg, name, dependencies, devDependencies, scripts };
    await writeFile(join(target, 'package.json'), encode(manifest));
    const switches = {
      style: opts.style,
      gsap: opts.gsap,
      scrollTrigger: opts.scrollTrigger,
      lenis: opts.lenis,
      graphics: opts.graphics === 'all' ? 'none' : opts.graphics,
      debug: false,
    };
    const config = await format(
      '// See DEVELOPER_GUIDE.md for settings and supported modes.\nexport default ' +
        JSON.stringify({ ...baseConfig, ...switches }),
      { parser: 'babel', singleQuote: true, printWidth: 96 },
    );
    await writeFile(join(target, 'src/config/project.js'), config);
    await copyFile(
      join(source, 'package-lock.json'),
      join(target, 'package-lock.json'),
      constants.COPYFILE_EXCL,
    );
    // npm uses the existing exact resolutions and removes entries unreachable from this manifest.
    const npm = (args) => execFileSync('npm', args, { cwd: target, stdio: 'inherit' });
    npm([
      'install',
      '--package-lock-only',
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
    ]);
    if (install) npm(['ci', '--no-audit', '--no-fund']);
    return target;
  } catch (error) {
    throw Error(
      'Generation stopped in ' + target + '. The directory was preserved. ' + error.message,
      { cause: error },
    );
  }
}

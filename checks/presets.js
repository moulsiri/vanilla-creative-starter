// Run from the complete kit after npm ci. Set KEEP_FIXTURES=1 to inspect the outputs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const source = fileURLToPath(new URL('../', import.meta.url));
const parent = await mkdtemp(join(tmpdir(), 'creative-starter-check-'));
console.log('Fixtures in ' + parent);
const cases = [
  ['minimal', 'minimal'],
  ['animation', 'animation'],
  ['storytelling', 'storytelling'],
  ['three', 'three'],
  ['webgpu', 'webgpu'],
  ['complete', 'complete'],
  ['scroll-only', 'minimal', '--style', 'scss', '--lenis', 'yes'],
  [
    'native',
    'minimal',
    '--graphics',
    'native',
    '--style',
    'tailwind',
    '--shaders',
    'yes',
    '--examples',
    'yes',
  ],
  ['mixed', 'complete', '--graphics', 'webgl', '--style', 'tailwind'],
];
function run(cwd, command, args) {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw Error(String(error.stdout) + String(error.stderr), { cause: error });
  }
}
try {
  for (const [name, preset, ...flags] of cases) {
    run(source, process.execPath, [
      'scripts/create-project.js',
      '--yes',
      '--dest',
      parent,
      '--name',
      name,
      '--preset',
      preset,
      '--install',
      'yes',
      ...flags,
    ]);
    const cwd = join(parent, name);
    const pkg = JSON.parse(await readFile(join(cwd, 'package.json')));
    for (const step of [
      'format:check',
      'lint',
      'build',
      ...(pkg.scripts['build:labs'] ? ['build:labs'] : []),
    ])
      run(cwd, 'npm', ['run', step]);
    const assets = (await readdir(join(cwd, 'dist/assets'), { withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name);
    if (
      ['minimal', 'scroll-only', 'storytelling', 'animation', 'complete', 'native'].includes(
        name,
      )
    ) {
      const index = JSON.parse(await readFile(join(cwd, 'dist/.vite/manifest.json')));
      assert(
        !Object.keys(index).some((key) =>
          /graphics\/(webgl|tsl)|graphics\/webgpu\/three/.test(key),
        ),
      );
    }
    if (name === 'minimal') {
      assert.deepEqual(pkg.dependencies, {});
      assert.equal(assets.filter((file) => file.endsWith('.js')).length, 1);
      const lock = JSON.parse(await readFile(join(cwd, 'package-lock.json')));
      for (const key of ['three', 'gsap', 'lenis', 'sass', 'tailwindcss', 'lil-gui']) {
        assert(!lock.packages['node_modules/' + key], key + ' in minimal lock');
        await assert.rejects(access(join(cwd, 'node_modules', key)));
      }
      assert.equal(
        assets.some((file) => file.endsWith('.wasm')),
        false,
      );
    }
    console.log(name + ' passed (' + assets.length + ' application assets)');
  }
  assert.throws(
    () =>
      run(source, process.execPath, [
        'scripts/create-project.js',
        '--yes',
        '--name',
        'minimal',
        '--dest',
        parent,
        '--preset',
        'minimal',
      ]),
    /already exists/,
  );
  assert.throws(
    () =>
      run(source, process.execPath, [
        'scripts/create-project.js',
        '--yes',
        '--name',
        'invalid',
        '--dest',
        parent,
        '--preset',
        'minimal',
        '--scrollTrigger',
        'yes',
      ]),
    /requires GSAP/,
  );
  console.log('Existing-project and configuration guards passed.');
} finally {
  if (!process.env.KEEP_FIXTURES) await rm(parent, { recursive: true, force: true });
}

import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { presets, preset } from './presets.js';
import { generate } from './generate.js';

const keys = [
  'preset',
  'name',
  'dest',
  'style',
  'graphics',
  'gsap',
  'scrollTrigger',
  'lenis',
  'shaders',
  'debug',
  'examples',
  'install',
];
const { values } = parseArgs({
  options: {
    ...Object.fromEntries(keys.map((key) => [key, { type: 'string' }])),
    yes: { type: 'boolean' },
    help: { type: 'boolean' },
  },
});
const rl = createInterface({ input: process.stdin, output: process.stdout });
const noninteractive = values.yes;
async function ask(key, label, initial, choices) {
  const supplied = values[key];
  for (;;) {
    const raw =
      supplied ??
      (noninteractive
        ? String(initial)
        : await rl.question(
            label + (choices ? ' (' + choices.join('/') + ')' : '') + ' [' + initial + '] ',
          ));
    const value = raw.trim() || String(initial);
    if (!choices || choices.includes(value)) return value;
    if (supplied !== undefined || noninteractive)
      throw Error('Invalid ' + key + '. Choose ' + choices.join(', '));
    console.log('Choose ' + choices.join(', '));
  }
}
const flag = async (key, label, initial) =>
  (await ask(key, label, initial ? 'yes' : 'no', ['yes', 'no'])) === 'yes';
try {
  if (values.help) {
    console.log(
      'npm run create-project -- --yes --preset minimal --name my-site --dest .. --install no\nPresets: ' +
        Object.keys(presets).join(', ') +
        '\nOptions: ' +
        keys.join(', '),
    );
  } else {
    if (!noninteractive)
      for (const [key, [title]] of Object.entries(presets)) console.log(key + ' — ' + title);
    const id = await ask('preset', 'Preset', 'animation', Object.keys(presets)),
      opts = preset(id);
    const name = await ask('name', 'Project name', 'creative-project'),
      dest = await ask('dest', 'Destination parent directory', '..');
    opts.style = await ask('style', 'Stylesheet', opts.style, ['css', 'scss', 'tailwind']);
    opts.gsap = await flag('gsap', 'Enable GSAP', opts.gsap);
    opts.scrollTrigger = await flag(
      'scrollTrigger',
      'Enable ScrollTrigger (requires GSAP)',
      opts.gsap && opts.scrollTrigger,
    );
    opts.lenis = await flag('lenis', 'Enable Lenis', opts.lenis);
    opts.graphics = await ask(
      'graphics',
      'Graphics mode (all includes every reference backend)',
      opts.graphics,
      ['none', 'webgl', 'webgpu', 'native', 'all'],
    );
    opts.shaders = await flag('shaders', 'Include shader examples', opts.shaders);
    opts.debug = await flag('debug', 'Include development debug tools', opts.debug);
    opts.examples = await flag('examples', 'Include learning examples', opts.examples);
    const install = await flag('install', 'Install dependencies now', true);
    const target = await generate({ name, dest, install, ...opts });
    console.log(
      'Created ' +
        target +
        '\n' +
        (install
          ? 'Run npm run dev in that directory.'
          : 'Run npm ci and npm run dev in that directory.'),
    );
  }
} catch (error) {
  console.error(
    error.code === 'EEXIST'
      ? 'That destination already exists. Choose a new project name or destination.'
      : error.message,
  );
  process.exitCode = 1;
} finally {
  rl.close();
}

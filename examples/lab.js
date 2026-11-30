import '@style';
import './lab.css';
import config from '../src/config/project.js';
import { catalog, renderers, loadAnimationHost } from 'virtual:labs';
import { mountGraphics } from '../src/core/graphics.js';
import { lifetime } from '../src/core/lifetime.js';
const params = new URLSearchParams(location.search);
const picker = document.querySelector('#picker'),
  stage = document.querySelector('#stage'),
  toggle = document.querySelector('#toggle'),
  status = document.querySelector('#status');
for (const { id, title, group } of catalog) picker.add(new Option(group + ' / ' + title, id));
const item = catalog.find((row) => row.id === params.get('demo')) ?? catalog[0];
let active;
async function mount() {
  toggle.disabled = true;
  status.textContent = '';
  const life = lifetime();
  active = life;
  try {
    const { default: lesson } = await item.load();
    if (life.signal.aborted) return;
    if (item.group === 'animation') {
      const { animationLab } = await loadAnimationHost();
      await animationLab(stage, life, config, lesson);
    } else {
      const holder = document.createElement('div');
      holder.dataset.canvas = '';
      stage.append(holder);
      life.own(() => holder.remove());
      const { start } = await renderers[item.group]();
      if (life.signal.aborted) return;
      const options = {
        ...config,
        renderer: { ...config.renderer, forceWebGL: params.get('backend') === 'webgl2' },
      };
      const graphics = await mountGraphics(holder, start, options, {
        signal: life.signal,
        ...(lesson ? { lesson } : {}),
      });
      life.own(() => graphics.destroy());
      status.textContent = holder.querySelector('canvas')?.dataset.backend ?? '';
    }
    toggle.textContent = 'Unmount';
  } catch (error) {
    await life.destroy();
    active = undefined;
    status.textContent = error.message;
    toggle.textContent = 'Mount';
  } finally {
    toggle.hidden = false;
    toggle.disabled = false;
  }
}
if (item) {
  picker.value = item.id;
  document.querySelector('#lesson').textContent = item.title;
  picker.onchange = () => {
    params.set('demo', picker.value);
    location.search = params.toString();
  };
  toggle.onclick = async () => {
    if (!active) {
      await mount();
      return;
    }
    toggle.disabled = true;
    await active.destroy();
    active = undefined;
    status.textContent = 'Unmounted';
    toggle.textContent = 'Mount';
    toggle.disabled = false;
  };
  void mount();
} else status.textContent = 'No examples were selected for this project.';
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) void active?.destroy();
});
if (import.meta.hot) import.meta.hot.dispose(() => active?.destroy());

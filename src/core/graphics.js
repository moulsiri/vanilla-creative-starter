import { lifetime } from './lifetime.js';

export async function mountGraphics(container, start, config, options = {}) {
  if (!container) throw Error('The configured canvas container does not exist.');
  const life = lifetime();
  const stop = () => life.destroy();
  const { signal, ...settings } = options;
  signal?.throwIfAborted();
  signal?.addEventListener('abort', stop, { once: true });
  life.own(() => signal?.removeEventListener('abort', stop));
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', config.canvas.label);
  container.hidden = false;
  container.append(canvas);
  life.own(() => canvas.remove());
  let message;
  function fail(error) {
    if (life.signal.aborted) return;
    void life.destroy();
    message = document.createElement('p');
    message.setAttribute('role', 'status');
    message.textContent = 'Graphics unavailable. ' + error.message;
    container.append(message);
  }
  let graphics;
  try {
    graphics = await start({ canvas, container, life, config, fail, ...settings });
  } catch (error) {
    fail(error);
  }
  return {
    ...graphics,
    async destroy() {
      await life.destroy();
      message?.remove();
    },
  };
}

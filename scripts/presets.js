const defaults = {
  style: 'css',
  gsap: false,
  scrollTrigger: false,
  lenis: false,
  graphics: 'none',
  shaders: false,
  debug: false,
  examples: false,
};
export const presets = {
  minimal: ['Minimal Vanilla JS', {}],
  animation: ['Creative Animation Website', { gsap: true, examples: true }],
  storytelling: [
    'Scroll Storytelling Website',
    { gsap: true, scrollTrigger: true, lenis: true, examples: true },
  ],
  three: ['Three.js Experience', { graphics: 'webgl', shaders: true, examples: true }],
  webgpu: ['WebGPU Experience', { graphics: 'webgpu', shaders: true, examples: true }],
  complete: [
    'Complete Creative Development Kit',
    {
      gsap: true,
      scrollTrigger: true,
      lenis: true,
      graphics: 'all',
      shaders: true,
      debug: true,
      examples: true,
    },
  ],
};
export function preset(id) {
  if (!Object.hasOwn(presets, id)) throw Error('Unknown preset: ' + id);
  return { ...defaults, ...presets[id][1] };
}

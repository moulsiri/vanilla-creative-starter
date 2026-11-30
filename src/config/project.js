// Edit one switch at a time. Vite rebuilds the import graph when this file changes.
export default {
  style: 'css', // css | scss | tailwind
  gsap: true,
  scrollTrigger: true,
  lenis: true,
  graphics: 'none', // none | webgl | webgpu | native
  debug: false,
  animation: { respectReducedMotion: true, duration: 0.65, ease: 'power2.out' },
  scroll: { anchors: true, smoothWheel: true, syncTouch: false, lerp: 0.1 },
  renderer: { antialias: true, alpha: false, maxPixelRatio: 2, forceWebGL: false },
  canvas: { container: '[data-canvas]', label: 'Interactive graphics', camera: 'perspective' },
};

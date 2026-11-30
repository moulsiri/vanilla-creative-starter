export function watchSize(container, maxDpr, resize, life) {
  let query;
  function update() {
    const { width, height } = container.getBoundingClientRect();
    resize(
      Math.max(1, Math.round(width)),
      Math.max(1, Math.round(height)),
      Math.min(devicePixelRatio, maxDpr),
    );
  }
  function monitorDpr() {
    query?.removeEventListener('change', monitorDpr);
    query = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');
    query.addEventListener('change', monitorDpr);
    update();
  }
  const observer = new ResizeObserver(update);
  observer.observe(container);
  monitorDpr();
  life.own(() => {
    observer.disconnect();
    query.removeEventListener('change', monitorDpr);
  });
}

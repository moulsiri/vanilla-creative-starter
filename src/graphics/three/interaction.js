export function pointerTracker(T, canvas, life, onMove = () => {}) {
  const pointer = new T.Vector2();
  function update(event) {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    onMove(pointer);
    return pointer;
  }
  canvas.addEventListener('pointermove', update, { signal: life.signal });
  return { pointer, update };
}
export function pickObjects({ T, camera, canvas, life }, objects, onPick) {
  const ray = new T.Raycaster();
  const tracker = pointerTracker(T, canvas, life);
  canvas.addEventListener(
    'click',
    (event) => {
      ray.setFromCamera(tracker.update(event), camera);
      const [hit] = ray.intersectObjects(objects, true);
      if (hit) onPick(hit);
    },
    { signal: life.signal },
  );
}
export async function orbit({ camera, canvas, life, invalidate }) {
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const controls = new OrbitControls(camera, canvas);
  controls.addEventListener('change', invalidate);
  life.own(() => {
    controls.removeEventListener('change', invalidate);
    controls.dispose();
  });
  return controls;
}

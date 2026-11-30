export default function points({ T, scene, onFrame }) {
  const positions = new Float32Array(900);
  for (let i = 0; i < positions.length; i++)
    positions[i] = Math.sin(i * 12.98 + Math.cos(i * 4.1)) * 1.4;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  const cloud = new T.Points(geometry, new T.PointsMaterial({ size: 0.035, color: 0xbfe5db }));
  scene.add(cloud);
  onFrame(({ dt }) => {
    cloud.rotation.y += dt * 0.25;
  });
}

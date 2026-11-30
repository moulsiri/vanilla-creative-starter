export default function timeline({ gsap, root }) {
  const tiles = root.querySelectorAll('[data-tile]');
  // The second beat overlaps the first by a quarter second.
  gsap
    .timeline()
    .from(tiles, { scale: 0.3, stagger: 0.12, ease: 'back.out(1.5)' })
    .to(tiles, { rotation: 90, stagger: 0.08 }, '-=0.25');
}

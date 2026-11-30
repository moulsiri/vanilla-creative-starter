export default function tweens({ gsap, root }) {
  const [a, b, c] = root.querySelectorAll('[data-tile]');
  gsap.to(a, { rotation: 90, duration: 1 }); // Current state → destination.
  gsap.from(b, { scale: 0.35, duration: 1 }); // Supplied state → current state.
  gsap.fromTo(c, { y: 20 }, { y: 0, duration: 1 }); // Both ends are explicit.
}

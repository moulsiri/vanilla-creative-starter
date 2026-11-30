export default function reveal({ gsap, root }) {
  // Animate inline-block words while preserving readable DOM text.
  gsap.from(root.querySelectorAll('[data-words] span'), {
    yPercent: 60,
    opacity: 0,
    stagger: 0.12,
    duration: 0.65,
    ease: 'power3.out',
  });
}

export default function responsive({ gsap, root }) {
  const media = gsap.matchMedia();
  // Each breakpoint owns its animations and reverts on a query change.
  media.add(
    { wide: '(min-width: 48rem)', small: '(max-width: 47.999rem)' },
    ({ conditions }) => {
      gsap.from(root.querySelectorAll('[data-tile]'), {
        x: conditions.wide ? 80 : 20,
        stagger: 0.13,
      });
    },
  );
  return () => media.revert();
}

export const motionQuery = '(prefers-reduced-motion: reduce)';
export function reducedMotion(config) {
  return config.animation.respectReducedMotion && matchMedia(motionQuery).matches;
}

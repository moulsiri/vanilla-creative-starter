# Smooth scroll guide

Wheel input supplies a delta. Lenis tracks a target position and moves the browser's scroll offset toward it on successive frames. ScrollTrigger can read that same document position. The module imports Lenis's recommended stylesheet when the feature loads.

| Configuration                             | Who advances time                                                  |
| ----------------------------------------- | ------------------------------------------------------------------ |
| Lenis off                                 | Browser scrolling, with GSAP available independently               |
| Lenis on, GSAP off                        | One browser `requestAnimationFrame` callback calls `lenis.raf(ms)` |
| Lenis and GSAP on                         | One GSAP ticker callback advances Lenis                            |
| Reduced motion with preferences respected | Native browser scrolling and anchor behavior                       |

```text
wheel delta → Lenis target
browser frame → GSAP ticker (seconds) → × 1000 → lenis.raf(milliseconds)
                                               ↓
                               document scroll position → ScrollTrigger.update()
```

The ticker's time is seconds since the ticker started. Lenis accepts a timestamp in milliseconds. Passing 2.5 directly would tell Lenis only 2.5 milliseconds had elapsed at the point the ticker reached 2.5 seconds. Timestamps from the browser frame callback are already milliseconds. Calling both clocks for the same instance advances the interpolator twice.

The module sets `autoRaf: false` and attaches one clock. The GSAP path sets `gsap.ticker.lagSmoothing(0)` as recommended by Lenis. This setting affects the application's GSAP ticker globally. If your application already has a timing policy, centralize that decision in `src/animations/scroll.js`. The module detaches its clock in a hidden tab and rechecks preferences when they change.

```js
const scrolling = smoothScroll({ config, gsap, ScrollTrigger });
scrolling.stop(); // Freeze Lenis while a modal owns input.
scrolling.start(); // Resume using the configured clock.
scrolling.destroy(); // Remove the instance, clock and preference listeners.
```

Pass only `{config}` for standalone Lenis. `scroll.anchors: true` handles same-page fragments. `syncTouch: false` preserves native touch gestures. Adjust `lerp` to change the rate of interpolation. Use `lenis: false` to opt out entirely. Set `data-lenis-prevent` on a nested scroll area that should handle its own input. [Lenis options, stylesheet and integration](https://github.com/darkroomengineering/lenis)

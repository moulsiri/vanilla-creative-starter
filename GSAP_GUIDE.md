# GSAP guide

A tween interpolates values on a target over time. A timeline schedules tweens against the same playhead. GSAP can update CSS transforms or plain JavaScript numbers such as `camera.position.z`.

Enable `gsap` in the project config. Enable `scrollTrigger` for scroll-position-driven animation. The centralized `setup(ScrollTrigger)` in `src/animations/gsap.js` registers the plugin before a tween refers to it. The default entrance moves the heading a small distance while keeping it readable. With reduced motion enabled, the heading stays in its final position.

## Try the lessons

Run `npm run labs` and choose an animation. Edit one file in `examples/animation/` and watch the result. Each receives a DOM scope and the configured GSAP instance.

| Lesson               | What to change                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `tweens.js`          | Compare a destination with `.to()`, a starting value with `.from()`, and both endpoints with `.fromTo()` |
| `timeline.js`        | Change `stagger` to offset siblings. Change `'-=0.25'` to alter the overlap                              |
| `reveal.js`          | Change the reveal distance and ease on the word spans                                                    |
| `responsive.js`      | Resize across 48rem. `gsap.matchMedia()` reverts the old breakpoint's animations                         |
| `scroll.js`          | Change start, end and scrub. Pinning reserves space while the playhead advances                          |
| `../webgl/camera.js` | Scroll to move a camera and rotate a mesh in one timeline                                                |

```js
const context = gsap.context(() => {
  gsap.to('.card', {
    y: -24,
    ease: 'none',
    scrollTrigger: { trigger: '.card', start: 'top 80%', end: 'top 30%', scrub: true },
  });
}, section);
life.own(() => context.revert());
```

A trigger measures the document positions where playback begins and ends. `scrub: true` maps scroll progress directly to tween progress. A numeric scrub eases the playhead toward that position. Pin a stable wrapper and animate its child for predictable measurements. After an image or font changes layout, call `ScrollTrigger.refresh()`. Use `update()` for a changed scroll position.

The lab host wraps each lesson in a media context. Unmount reverts its inline styles, triggers and pins. For animations created later in an event handler, create them inside the owning context or keep their references and kill them during teardown. [GSAP documentation](https://gsap.com/docs/v3/) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Responsive animation](https://gsap.com/docs/v3/GSAP/gsap.matchMedia/)

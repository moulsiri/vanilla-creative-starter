// One owner per mounted feature. A late asynchronous result can register cleanup safely.
export function lifetime() {
  const controller = new AbortController();
  const cleanups = [];
  let teardown;
  return {
    signal: controller.signal,
    own(cleanup) {
      if (controller.signal.aborted) return cleanup();
      cleanups.push(cleanup);
    },
    destroy() {
      if (teardown) return teardown;
      teardown = Promise.resolve().then(async () => {
        const errors = [];
        for (const cleanup of cleanups.reverse()) {
          try {
            await cleanup();
          } catch (error) {
            errors.push(error);
          }
        }
        cleanups.length = 0;
        if (errors.length) throw new AggregateError(errors, 'Cleanup failed');
      });
      controller.abort();
      return teardown;
    },
  };
}

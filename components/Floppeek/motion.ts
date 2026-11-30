import { useReducedMotion } from '@mantine/hooks';

const QUERY = '(prefers-reduced-motion: no-preference)';

/** The reader allows motion: animations run, a stage below the fold waits to open in view. */
export function moving() {
  return window.matchMedia(QUERY).matches;
}

/** Timeouts an effect can clear all at once when it is torn down. */
export function timeouts() {
  const pending = new Set<ReturnType<typeof setTimeout>>();
  return {
    later(fn: () => void, ms: number) {
      const timer = setTimeout(() => {
        pending.delete(timer);
        fn();
      }, ms);
      pending.add(timer);
      return timer;
    },
    cancel(timer: ReturnType<typeof setTimeout> | undefined) {
      if (timer !== undefined) {
        clearTimeout(timer);
        pending.delete(timer);
      }
    },
    clear() {
      pending.forEach(clearTimeout);
      pending.clear();
    },
  };
}

/**
 * `moving()` as a hook, following the media query as it changes. The served HTML and the
 * hydration pass assume motion (the finished pictures are the same either way); the first effect
 * pass settles it.
 */
export function useMoving() {
  return !useReducedMotion();
}

/** A key goes down for 120 ms (`data-down`, which the keycap's style reads) */
export function pressKey(key: HTMLElement, timers: ReturnType<typeof timeouts>) {
  key.setAttribute('data-down', '');
  timers.later(() => key.removeAttribute('data-down'), 120);
}

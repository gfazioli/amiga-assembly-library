import { act } from '@testing-library/react';

/**
 * jsdom has no reduced-motion preference and an IntersectionObserver that never reports: these
 * make both something a test sets. Call `mockMotion` and `mockIntersectionObserver` in
 * `beforeEach`.
 */
export function mockMotion(motion: boolean) {
  (window.matchMedia as jest.Mock).mockImplementation((query: string) => ({
    matches: query.includes('no-preference') ? motion : !motion,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

interface Observer {
  callback: IntersectionObserverCallback;
  target?: Element;
}

let observers: Observer[] = [];

export function mockIntersectionObserver() {
  observers = [];
  class FakeObserver {
    private record: Observer;

    constructor(callback: IntersectionObserverCallback) {
      this.record = { callback };
      observers.push(this.record);
    }

    observe(target: Element) {
      this.record.target = target;
    }

    unobserve() {}

    disconnect() {
      observers = observers.filter((observer) => observer !== this.record);
    }

    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver;
}

/** Tells every observer of `target` how much of it is on screen (its height, shown or not) */
export function intersect(target: Element, visible: boolean, height = 600) {
  const entry = {
    isIntersecting: visible,
    boundingClientRect: { height },
    intersectionRect: { height: visible ? height : 0 },
  } as IntersectionObserverEntry;
  act(() => {
    observers
      .filter((observer) => observer.target === target)
      .forEach((observer) => observer.callback([entry], {} as IntersectionObserver));
  });
}

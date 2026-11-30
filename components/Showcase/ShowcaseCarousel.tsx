'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Container, VisuallyHidden } from '@mantine/core';
import { moving, useMoving } from '@/components/Floppeek/motion';
import { SlideContext } from './slide-context';
import floppeek from '@/components/Floppeek/Floppeek.module.css';
import classes from './Showcase.module.css';

export interface ShowcaseSlide {
  /** The anchor: `#floppeek` and `#guru` show the slide */
  id: string;
  name: string;
  /** The pick's name on a phone */
  short: string;
  content: React.ReactNode;
}

/** How long a slide stays once it has settled */
export const DWELL = 9000;
/** 160 ms out and 240 ms in: the change, during which nothing counts */
export const FADE = 400;

type Cause = 'auto' | 'reader' | 'link';

/** 16px icons drawn in 2px blocks */
const ICONS = {
  pause: 'M3 2h4v12H3zM9 2h4v12H9z',
  play: 'M4 2h2v12H4zM6 3h2v10H6zM8 5h2v6H8zM10 7h2v2h-2z',
  previous: 'M9 3h2v2H9zM7 5h2v2H7zM5 7h2v2H5zM7 9h2v2H7zM9 11h2v2H9z',
  next: 'M5 3h2v2H5zM7 5h2v2H7zM9 7h2v2H9zM7 9h2v2H7zM5 11h2v2H5z',
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Keyboard focus only: a mouse click leaves focus on the button clicked */
function focusVisible(el: Element) {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/**
 * The carousel around the slides: a bar (the section's name, Pause/Play, arrows, a pick for each
 * slide) and the slides in one grid cell, so the cell is as tall as the taller one and nothing
 * moves when they change.
 *
 * Two different things keep it still. A STOP is the reader's switch and lasts until Play: the
 * Pause button, an arrow or a pick (they chose the slide), any click inside a slide (they took
 * the controls). A HOLD is momentary, and when the last one ends the dwell starts again from
 * zero: a pointer that moves over the frame, keyboard focus in it, a finger down, a hidden tab,
 * less than half of it on screen, the 400 ms of a change. Reduced motion: nothing rotates, there
 * is no Pause button, the changes are instant.
 *
 * Logic runs on timers, not on animationend; the underline (`data-counting`) is restarted with
 * the timer, so what is drawn is what is counted. The hidden slide is `inert` from an effect,
 * never in the served HTML.
 */
export function ShowcaseCarousel({ slides }: { slides: ShowcaseSlide[] }) {
  const allowed = useMoving();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(true);
  // The change in progress (400 ms), if any: nothing counts and the new slide is not settled
  const [change, setChange] = useState<'fade' | 'instant' | null>(null);
  const [status, setStatus] = useState('');

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pickRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rotationRef = useRef<HTMLButtonElement>(null);
  const indexRef = useRef(0);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** What holds the timer for the moment; the frame is off screen until the observer says not */
  const holds = useRef(new Set(['offscreen']));

  const hold = useCallback((name: string, on: boolean) => {
    if (on === holds.current.has(name)) {
      return;
    }
    if (on) {
      holds.current.add(name);
    } else {
      holds.current.delete(name);
    }
    setHeld(holds.current.size > 0);
  }, []);

  const show = useCallback(
    (i: number, cause: Cause) => {
      const next = (i + slides.length) % slides.length;
      if (cause === 'reader') {
        setPlaying(false);
      }
      if (next === indexRef.current) {
        return;
      }
      const fade = moving() && cause !== 'link';
      // Focus never stays in a slide that goes (Safari does not focus a button on click):
      // it moves to the name of the one that comes, before that one goes inert
      const leaving = slideRefs.current[indexRef.current];
      if (leaving?.contains(document.activeElement)) {
        pickRefs.current[next]?.focus();
      }
      indexRef.current = next;
      setIndex(next);
      setChange(fade ? 'fade' : 'instant');
      setStatus(
        cause === 'reader' ? `Slide ${next + 1} of ${slides.length}: ${slides[next].name}` : ''
      );
      hold('transition', true);
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(
        () => {
          setChange(null);
          hold('transition', false);
        },
        fade ? FADE : 0
      );
    },
    [slides, hold]
  );

  // The hidden slide is out of reach (inert, with visibility: hidden in CSS), from here on
  useEffect(() => {
    slideRefs.current.forEach((el, i) => el?.toggleAttribute('inert', i !== index));
  }, [index]);

  // The dwell, counted with the underline that draws it. Anything that holds or stops it
  // cancels it; when it can run again it starts from zero
  useEffect(() => {
    const section = sectionRef.current;
    if (!allowed || !playing || held || !section) {
      return undefined;
    }
    section.removeAttribute('data-counting');
    void section.offsetWidth; // restart the underline
    section.setAttribute('data-counting', '');
    const timer = setTimeout(() => show(indexRef.current + 1, 'auto'), DWELL);
    return () => {
      clearTimeout(timer);
      section.removeAttribute('data-counting');
    };
  }, [allowed, playing, held, index, show]);

  // The holds that come from the page
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return undefined;
    }
    const abort = new AbortController();
    const { signal } = abort;

    // A pointer that MOVES over the frame. A page scrolled under a parked pointer is not one:
    // browsers send a synthetic move, at the same screen position, after a scroll
    let lastX: number | null = null;
    let lastY: number | null = null;
    document.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') {
          return;
        }
        const moved = lastX !== null && (event.screenX !== lastX || event.screenY !== lastY);
        lastX = event.screenX;
        lastY = event.screenY;
        if (moved) {
          hold('pointer', event.target instanceof Node && frame.contains(event.target));
        }
      },
      { passive: true, signal }
    );
    frame.addEventListener(
      'pointerleave',
      (event) => {
        if (event.pointerType !== 'touch') {
          hold('pointer', false);
        }
      },
      { signal }
    );
    // A finger down in it, until it lifts or the browser takes the gesture for a scroll
    frame.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType === 'touch') {
          hold('touch', true);
        }
      },
      { signal }
    );
    for (const type of ['pointerup', 'pointercancel'] as const) {
      document.addEventListener(
        type,
        (event) => {
          if (event.pointerType === 'touch') {
            hold('touch', false);
          }
        },
        { passive: true, signal }
      );
    }

    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden), {
      passive: true,
      signal,
    });
    hold('hidden', document.hidden);

    // At least half of it on screen (half of the viewport, when it is taller than that)
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          const need = Math.min(entry.boundingClientRect.height, window.innerHeight) * 0.5;
          hold('offscreen', !(entry.isIntersecting && entry.intersectionRect.height >= need));
        },
        { threshold: Array.from({ length: 21 }, (_, k) => k / 20) }
      );
      observer.observe(frame);
    } else {
      hold('offscreen', false);
    }

    // #floppeek and #guru are the slides: a link to one shows it, at once
    const fromHash = () => {
      const k = slides.findIndex((slide) => `#${slide.id}` === window.location.hash);
      if (k >= 0) {
        show(k, 'link');
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash, { signal });

    return () => {
      abort.abort();
      observer?.disconnect();
    };
  }, [hold, show, slides]);

  // The change's own timer goes with the section
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const dwell = { '--dwell': `${DWELL}ms` } as React.CSSProperties;
  // One value per slide, so a hold flipping does not re-render the slides' consumers
  const slideStates = useMemo(
    () =>
      slides.map((_, k) => ({
        active: k === index,
        settled: k === index && change === null,
      })),
    [slides, index, change]
  );

  // Keyboard focus in the frame holds, except on Pause/Play itself: Play from the keyboard
  // would start nothing until the reader tabbed away
  const checkFocus = () => {
    const el = document.activeElement;
    hold(
      'focus',
      Boolean(el) &&
        Boolean(frameRef.current?.contains(el)) &&
        el !== rotationRef.current &&
        focusVisible(el as Element)
    );
  };

  return (
    <section
      ref={sectionRef}
      className={floppeek.section}
      aria-roledescription="carousel"
      aria-labelledby="showcase-title"
      data-instant={change === 'instant' ? '' : undefined}
      style={dwell}
    >
      <Container
        ref={frameRef}
        size="lg"
        className={classes.frame}
        onFocus={checkFocus}
        onBlur={() => setTimeout(checkFocus, 0)}
      >
        <h2 id="showcase-title" className={classes.label}>
          Also by the author
        </h2>

        <div
          className={classes.controls}
          role="group"
          aria-label="Slide controls"
          data-showcase-controls
        >
          <button
            ref={rotationRef}
            type="button"
            className={classes.gadget}
            aria-label={playing ? 'Pause the slides' : 'Play the slides'}
            hidden={!allowed}
            onClick={() => setPlaying((on) => !on)}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button
            type="button"
            className={classes.gadget}
            aria-label="Previous slide"
            aria-controls="showcase-slides"
            onClick={() => show(index - 1, 'reader')}
          >
            <Icon name="previous" />
          </button>
          <ul className={classes.picker}>
            {slides.map((slide, k) => (
              <li key={slide.id}>
                <button
                  ref={(el) => {
                    pickRefs.current[k] = el;
                  }}
                  type="button"
                  className={classes.pick}
                  aria-current={k === index ? 'true' : undefined}
                  aria-controls="showcase-slides"
                  aria-label={`${slide.name}, slide ${k + 1} of ${slides.length}`}
                  onClick={() => show(k, 'reader')}
                >
                  {slide.short === slide.name ? (
                    slide.name
                  ) : (
                    <>
                      <span className={classes.wide}>{slide.name}</span>
                      <span className={classes.narrow}>{slide.short}</span>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={classes.gadget}
            aria-label="Next slide"
            aria-controls="showcase-slides"
            onClick={() => show(index + 1, 'reader')}
          >
            <Icon name="next" />
          </button>
        </div>

        {/* Says the slide's name when the reader chooses one; silent while it rotates by itself */}
        <VisuallyHidden component="p" aria-live="polite" aria-atomic="true">
          {status}
        </VisuallyHidden>

        {/* Anything the reader does inside a slide (a demo's key, Copy, a link): they have taken
            the controls, and the rotation stops until Play */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          id="showcase-slides"
          className={classes.slides}
          data-showcase-slides
          onClick={() => setPlaying(false)}
        >
          {slides.map((slide, k) => (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[k] = el;
              }}
              id={slide.id}
              className={`${classes.slide} ${floppeek.columns}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slide.name}, ${k + 1} of ${slides.length}`}
              data-showcase-slide
              data-active={k === index ? '' : undefined}
            >
              <SlideContext.Provider value={slideStates[k]}>{slide.content}</SlideContext.Provider>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

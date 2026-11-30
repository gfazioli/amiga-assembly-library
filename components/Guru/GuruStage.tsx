'use client';

import { useEffect, useRef, useState } from 'react';
import { AmigaErrorBoundary } from 'react-amiga-guru-meditation';
import 'react-amiga-guru-meditation/styles.css';
import { AmigaWindow } from '@/components/AmigaWindow/AmigaWindow';
import { moving, timeouts, useMoving } from '@/components/Floppeek/motion';
import { useSlide } from '@/components/Showcase/slide-context';
import { GURU_DEMO } from './guru';
import shared from '@/components/Floppeek/Floppeek.module.css';
import classes from './GuruStage.module.css';

/**
 * preview  the Guru forced on (`show`): the served picture, nothing thrown
 * app      <Dashboard /> rendering
 * thrown   <Dashboard /> threw while rendering and the boundary caught it: a reader's press only
 */
export type Mode = 'preview' | 'app' | 'thrown';

const DEMO_ERROR = new Error(GURU_DEMO);
const PREVIEW_ID = 'guru-screen';
const HINT_ID = 'guru-hint';

const LABELS = {
  preview: `The Guru Meditation alert, red on black: Software Failure. Press left mouse button to continue. Guru Meditation number ${GURU_DEMO.slice(1)}.`,
  app: 'Dashboard, a small status panel, rendering normally.',
};

/** What <Dashboard /> draws while it works: a status panel, still */
function DashboardPanel() {
  return (
    <div className={classes.dash}>
      <div className={classes.dashTop}>
        <span>Dashboard</span>
        <span className={classes.ok}>running</span>
      </div>
      <div className={classes.dashRow}>
        <span className={classes.k}>Chip RAM</span>
        <i className={classes.bar} style={{ '--v': 0.72 } as React.CSSProperties} />
        <span>1843200</span>
      </div>
      <div className={classes.dashRow}>
        <span className={classes.k}>Fast RAM</span>
        <i className={classes.bar} style={{ '--v': 0.38 } as React.CSSProperties} />
        <span>6291456</span>
      </div>
      <div className={classes.dashRow}>
        <span className={classes.k}>Tasks</span>
        <span className={classes.t}>12 ready, 3 waiting</span>
      </div>
      <div className={classes.dashRow}>
        <span className={classes.k}>Errors</span>
        <span className={classes.t}>0</span>
      </div>
      <p className={classes.dashNote}>Nothing has thrown yet.</p>
    </div>
  );
}

/** The component the key breaks: armed, it throws while it renders, a real error */
function Dashboard({ armed }: { armed: boolean }) {
  if (armed) {
    throw new Error(GURU_DEMO);
  }
  return <DashboardPanel />;
}

/**
 * The Guru's demonstration: a desk (the component's file, a chip, a key) and a window that is
 * one real AmigaErrorBoundary in three states (Mode).
 *
 * The served HTML is the finished picture, the Guru forced on, which is also what a reader
 * without JavaScript or with reduced motion keeps. With motion, the stage waits unseen as
 * Dashboard; the first time its slide has settled and the stage is on screen, Dashboard runs for
 * a beat, the key goes down and the Guru appears (forced, not thrown: a real throw is logged by
 * React, and no visitor's console should hold one they did not cause). The key throws a real
 * error. Leaving the slide puts the finished picture back.
 */
export function GuruStage() {
  const slide = useSlide();
  const motion = useMoving();
  const [mode, setMode] = useState<Mode>('preview');
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);
  const boundary = useRef<AmigaErrorBoundary>(null);
  const timers = useRef<ReturnType<typeof timeouts>>(null);
  timers.current ??= timeouts();
  // The first showing has played (or can never play): the stage is its finished picture
  const played = useRef(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const activeRef = useRef(slide.active);
  activeRef.current = slide.active;

  const pressKey = () => {
    const key = keyRef.current;
    key?.setAttribute('data-down', '');
    timers.current?.later(() => key?.removeAttribute('data-down'), 120);
  };

  // Armed: with motion, a slide that is not shown yet waits as Dashboard, unseen. A slide
  // shown by a #guru link keeps its finished picture
  useEffect(() => {
    const all = timers.current;
    if (
      moving() &&
      'IntersectionObserver' in window &&
      !activeRef.current &&
      window.location.hash !== '#guru'
    ) {
      setMode('app');
    } else {
      played.current = true;
    }
    let observer: IntersectionObserver | undefined;
    if (stageRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
        {
          threshold: 0.35,
        }
      );
      observer.observe(stageRef.current);
    }
    return () => {
      observer?.disconnect();
      all?.clear();
    };
  }, []);

  // The first showing: Dashboard for a beat, the key goes down, the Guru
  useEffect(() => {
    if (played.current || !slide.settled || !inView || !motion) {
      return undefined;
    }
    const timer = timers.current?.later(() => {
      if (!played.current) {
        played.current = true;
        pressKey();
        setMode('preview');
      }
    }, 900);
    return () => timers.current?.cancel(timer);
  }, [slide.settled, inView, motion]);

  // Reduced motion arrived while it waited: the finished picture
  useEffect(() => {
    if (!motion && !played.current) {
      played.current = true;
      setMode('preview');
    }
  }, [motion]);

  // Leaving the slide puts the finished picture back, so no live alert is left in a hidden slide
  useEffect(() => {
    if (slide.active || !played.current) {
      return;
    }
    if (modeRef.current === 'thrown') {
      boundary.current?.resetErrorBoundary();
    }
    setMode('preview');
  }, [slide.active]);

  const onReset = () => {
    // Focus on the alert's own Continue button goes with it: back to the key
    if (screenRef.current?.contains(document.activeElement)) {
      keyRef.current?.focus();
    }
    setMode('app');
  };

  const onKey = () => {
    played.current = true;
    pressKey();
    if (mode === 'app') {
      setMode('thrown');
      return;
    }
    if (mode === 'thrown') {
      boundary.current?.resetErrorBoundary();
    }
    setMode('app');
  };

  // "Press left mouse button to continue", on the forced Guru: the library takes no click there
  const onScreenClick = () => {
    if (mode === 'preview') {
      played.current = true;
      setMode('app');
    }
  };

  const guru = mode !== 'app';
  const real = mode === 'thrown';

  return (
    <figure ref={stageRef} className={shared.stage} data-state={guru ? 'guru' : 'app'}>
      <div className={shared.desk}>
        {/* The component's file as a Workbench project icon: 64 units shown at 128px, like the disk */}
        <svg className={shared.disk} viewBox="0 0 64 64" shapeRendering="crispEdges" aria-hidden>
          <rect width="64" height="64" rx="4" fill="#fff" />
          <path d="M10 2h30l14 14v46H10z" fill="#000022" />
          <path d="M11 3h28.5L53 16.5V61H11z" fill="#0055aa" />
          <path d="M40 3v14h13z" fill="#000022" />
          <path d="M41 5.5 50.5 15H41z" fill="#cbd0da" />
          <rect x="17" y="22" width="18" height="3" fill="#fff" />
          <rect x="21" y="28" width="24" height="3" fill="#ffc680" />
          <rect x="21" y="34" width="14" height="3" fill="#fff" />
          <rect x="17" y="40" width="10" height="3" fill="#fff" />
          <rect x="16" y="46" width="32" height="12" fill="#fff" />
          <rect x="16" y="46" width="32" height="3" fill="#ff8800" />
          <text x="32" y="57" textAnchor="middle" fill="#000022">
            TSX
          </text>
        </svg>
        <div className={shared.how}>
          <span className={shared.file}>&lt;Dashboard /&gt;</span>
          <button
            ref={keyRef}
            type="button"
            className={shared.key}
            aria-controls={PREVIEW_ID}
            aria-describedby={HINT_ID}
            onClick={onKey}
          >
            <span className={shared.keyCap}>{guru ? 'Continue' : 'Throw an error'}</span>
          </button>
          <span id={HINT_ID} className={shared.hint}>
            {guru ? 'Or click the alert, as it says.' : 'Press it: Dashboard throws a real error.'}
          </span>
        </div>
      </div>

      <AmigaWindow
        title="Dashboard"
        caption={
          <>
            A real error boundary: the key makes <code>&lt;Dashboard /&gt;</code> throw while it
            renders, the Guru takes its place, and a click (or its Continue button, from the
            keyboard) resets it.
          </>
        }
      >
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          ref={screenRef}
          id={PREVIEW_ID}
          className={classes.guruScreen}
          data-state={guru ? 'guru' : 'app'}
          onClick={onScreenClick}
        >
          {/* Forced or at rest, the alert is a picture and must not be announced; a real one is
              the feature on show. Only these attributes change, so the boundary stays mounted */}
          <div
            role={real ? undefined : 'img'}
            aria-label={real ? undefined : LABELS[mode === 'preview' ? 'preview' : 'app']}
          >
            <div aria-hidden={real ? undefined : true}>
              <AmigaErrorBoundary
                ref={boundary}
                show={mode === 'preview'}
                error={DEMO_ERROR}
                showDetails={false}
                onReset={onReset}
              >
                <Dashboard armed={mode === 'thrown'} />
              </AmigaErrorBoundary>
            </div>
          </div>
          <p className={classes.note}>Only Dashboard is gone: the page around it carries on.</p>
        </div>
      </AmigaWindow>
    </figure>
  );
}

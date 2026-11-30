import { IconArrowUpRight } from '@tabler/icons-react';
import { Button } from '@mantine/core';
import { ShellCommand } from '@/components/Floppeek/ShellCommand';
import { GURU_INSTALL, GURU_URL, GURU_VERSION } from './guru';
import { GuruStage } from './GuruStage';
import classes from '@/components/Floppeek/Floppeek.module.css';

const FACTS = [
  [
    'Drop-in',
    'The API of react-error-boundary: fallback, fallbackRender, onError, onReset, resetKeys.',
  ],
  [
    'Themes',
    <>
      Colours, font and blink are <code>--ragm-*</code> CSS variables: this site&apos;s 404 page is
      the same component, in amber.
    </>,
  ],
  ['Small', 'About 2 KB gzipped, no runtime dependencies, MIT licence. React 18 or later.'],
] as const;

/**
 * react-amiga-guru-meditation, the author's React error boundary, as the second slide of the
 * home page's last section: the same three areas as Floppeek's (FloppeekSlide), with its classes.
 * The Guru in small is the brand; the demonstration (GuruStage) is a real error boundary.
 */
export function GuruSlide() {
  return (
    <>
      <div className={classes.head}>
        <div className={classes.brand}>
          {/* The Guru in small: its box, its border, its two lines. 16 units at 4:1 */}
          <svg className={classes.icon} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
            <rect width="16" height="16" fill="#f22" />
            <rect x="2" y="2" width="12" height="12" fill="#000" />
            <path d="M4 6h8v1H4zM5 9h6v1H5z" fill="#f22" />
          </svg>
          <div>
            <p className={classes.eyebrow}>In your React app</p>
            <h3 className={classes.name}>Guru Meditation</h3>
          </div>
        </div>
        <p className={classes.tag}>The Amiga&apos;s alert, as a React error boundary</p>
        <p className={classes.intro}>
          Wrap a part of your React app in <code>AmigaErrorBoundary</code>: when a component throws,
          the Guru Meditation takes its place, and a click continues, as on the Amiga.
        </p>
      </div>

      <div className={classes.more}>
        <dl className={classes.facts}>
          {FACTS.map(([term, text]) => (
            <div key={term} className={classes.fact}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <div className={classes.actions}>
          <Button
            component="a"
            href={GURU_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="md"
            rightSection={<IconArrowUpRight size={18} aria-hidden />}
          >
            Open the playground
          </Button>
          <span className={classes.meta}>Version {GURU_VERSION} · on npm:</span>
        </div>
        <ShellCommand command={GURU_INSTALL} label="Copy the npm command" />
      </div>

      <GuruStage />
    </>
  );
}

'use client';

import { useEffect } from 'react';
import { Marquee } from '@gfazioli/mantine-marquee';
import '@gfazioli/mantine-marquee/styles.css';
import { useLocalStorage } from '@mantine/hooks';
import {
  FLOPPEEK_DISMISSED_ATTRIBUTE,
  FLOPPEEK_STORAGE_KEY,
  FLOPPEEK_URL,
} from '@/components/Floppeek/floppeek';
import { GURU_URL } from '@/components/Guru/guru';
import classes from './AnnouncementTicker.module.css';

/**
 * The banner's two announcements as an Amiga demo's scroller: both in their long form, right to
 * left, at about 60px a second (about 27 s a loop), paused under the pointer. `@gfazioli/mantine-marquee` renders its copies without `aria-hidden`,
 * so the whole scroller is hidden from assistive tech and its links are out of the Tab order: the
 * static line beside it, short and whole, is the one copy a screen reader or the Tab key gets, and
 * it takes the scroller's place on keyboard focus, under reduced motion, and for a reader who
 * already closed Floppeek's announcement (then the Guru alone, nothing to scroll).
 */
export function AnnouncementTicker() {
  const [floppeekDismissed] = useLocalStorage({
    key: FLOPPEEK_STORAGE_KEY,
    defaultValue: false,
    getInitialValueInEffect: true,
  });

  // The pre-paint script's attribute, again: a hydration error elsewhere on a page makes React
  // rebuild <html> without it. Never removed: a reader cannot take a dismissal back.
  useEffect(() => {
    if (floppeekDismissed) {
      document.documentElement.setAttribute(FLOPPEEK_DISMISSED_ATTRIBUTE, '');
    }
  }, [floppeekDismissed]);

  return (
    <div className={classes.ticker}>
      <div className={classes.static}>
        <span data-announce="floppeek">
          <span className={classes.new}>New: </span>
          <a href={FLOPPEEK_URL} aria-label="Floppeek, Quick Look for Amiga disk images on the Mac">
            Floppeek
          </a>
          <span className={classes.more}>, Quick Look for .adf on the Mac</span>
        </span>
        <i className={classes.sep} aria-hidden />
        <span data-announce="guru">
          <span className={classes.newAlone}>New: </span>
          <a
            href={GURU_URL}
            aria-label="react-amiga-guru-meditation, the Amiga Guru Meditation as a React error boundary"
          >
            <span className={classes.wide}>react-amiga-guru-meditation</span>
            <span className={classes.narrow}>Guru Meditation</span>
          </a>
          <span className={classes.more}>, the Guru for React</span>
        </span>
      </div>
      {!floppeekDismissed && (
        <Marquee
          aria-hidden
          className={classes.marquee}
          duration={27}
          // One loop is about 1600px: four copies leave no gap on any screen, 4K included
          repeat={4}
          gap="xl"
          pauseOnHover
        >
          <span className={classes.item}>
            New:{' '}
            <a href={FLOPPEEK_URL} tabIndex={-1}>
              Floppeek
            </a>
            , Quick Look for Amiga disk images on the Mac. Press Space on an .adf in the Finder
          </span>
          <i className={classes.sep} />
          <span className={classes.item}>
            New:{' '}
            <a href={GURU_URL} tabIndex={-1}>
              react-amiga-guru-meditation
            </a>
            , the Amiga Guru Meditation as a React error boundary
          </span>
          <i className={classes.sep} />
        </Marquee>
      )}
    </div>
  );
}

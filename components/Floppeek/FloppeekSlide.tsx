import { IconArrowUpRight } from '@tabler/icons-react';
import { Button } from '@mantine/core';
import { FLOPPEEK_BREW, FLOPPEEK_URL, FLOPPEEK_VERSION } from './floppeek';
import { FloppeekStage } from './FloppeekStage';
import { ShellCommand } from './ShellCommand';
import classes from './Floppeek.module.css';

const FACTS = [
  ['Icons', 'In the Finder, each .adf becomes a floppy with the volume name on its label.'],
  ['Disks', 'OFS and FFS, double and high density, game and demo disks too.'],
  ['Free', 'Open source under the MIT licence, for macOS 15 or later.'],
] as const;

/**
 * Floppeek, the author's Quick Look app for Amiga disk images, as the first slide of the home
 * page's last section (Showcase, which wraps it in the slide and its grid): after the library's
 * own sections, so it pushes none of them down. The pitch on the left, the demonstration on the
 * right (FloppeekStage); on a phone the demonstration comes between the pitch and the small
 * print.
 */
export function FloppeekSlide() {
  return (
    <>
      <div className={classes.head}>
        <div className={classes.brand}>
          {/* The h3 beside it names the product */}
          <img
            className={classes.icon}
            src="/floppeek/icon-256.png"
            alt=""
            width={64}
            height={64}
            loading="lazy"
          />
          <div>
            <p className={classes.eyebrow}>On your Mac</p>
            <h3 className={classes.name}>Floppeek</h3>
          </div>
        </div>
        <p className={classes.tag}>Quick Look for Amiga disk images</p>
        <p className={classes.intro}>
          Select an .adf in the Finder and press Space: a Workbench-style window lists every drawer
          and file on the disk, the way AmigaDOS List prints them, in Topaz.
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
            href={FLOPPEEK_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="md"
            rightSection={<IconArrowUpRight size={18} aria-hidden />}
          >
            Get Floppeek
          </Button>
          <span className={classes.meta}>Version {FLOPPEEK_VERSION} · a DMG, or Homebrew:</span>
        </div>
        <ShellCommand command={FLOPPEEK_BREW} label="Copy the Homebrew command" />
      </div>

      <FloppeekStage />
    </>
  );
}

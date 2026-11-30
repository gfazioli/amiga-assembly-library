'use client';

import { VisuallyHidden } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import classes from './Floppeek.module.css';

interface ShellCommandProps {
  /** The command, shown after the Shell's `1>` prompt and copied as it is */
  command: string;
  /** The Copy button's accessible name */
  label: string;
}

/**
 * A command at the Shell's prompt, with a button that copies it. The button keeps its name; a
 * polite status line says the copy worked, as the visible "Copied" does.
 */
export function ShellCommand({ command, label }: ShellCommandProps) {
  const clipboard = useClipboard({ timeout: 2000 });
  return (
    <div className={classes.brew}>
      <code>{command}</code>
      <button
        type="button"
        className={classes.copy}
        aria-label={label}
        onClick={() => clipboard.copy(command)}
      >
        {clipboard.copied ? 'Copied' : 'Copy'}
      </button>
      <VisuallyHidden role="status">
        {clipboard.copied ? 'Copied to the clipboard' : ''}
      </VisuallyHidden>
    </div>
  );
}

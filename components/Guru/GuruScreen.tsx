'use client';

import { AmigaErrorBoundary } from 'react-amiga-guru-meditation';
import 'react-amiga-guru-meditation/styles.css';
import { Button, Group, Kbd, Text, Title, VisuallyHidden } from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { Link } from '@/components/Link/Link';
import { GURU_URL } from './guru';
import classes from './GuruScreen.module.css';

/** 404 as the alert number; 4C 4F 53 54 is "LOST" in ASCII, as the real 48454C50 is "HELP". */
const NOT_FOUND_GURU = '#00000404.4C4F5354';
const NOT_FOUND = new Error(NOT_FOUND_GURU);

function Credit() {
  return (
    <Text size="xs" c="dimmed" className={classes.credit}>
      This screen is <a href={GURU_URL}>react-amiga-guru-meditation</a>, a React error boundary.
    </Text>
  );
}

/**
 * The 404: the Guru Meditation, forced on with `show` (nothing was thrown), in amber on the
 * site's screen: on AmigaOS 2.x and 3.x a recoverable alert was yellow. In `show` mode the
 * component takes no click, so the page lays a link to the home page over the alert, for the
 * mouse; the keyboard and assistive tech have the Home gadget below.
 */
export function GuruNotFound() {
  return (
    <div className={classes.screen} data-kind="not-found">
      <div className={classes.band}>
        <AmigaErrorBoundary
          show
          error={NOT_FOUND}
          title="Page not found. Press left mouse button to continue."
          formatGuru={() => (
            <>
              <span aria-hidden>{NOT_FOUND_GURU}</span>
              <VisuallyHidden>error 404</VisuallyHidden>
            </>
          )}
          showDetails={false}
        />
        <Link href="/" className={classes.continue} tabIndex={-1} aria-hidden="true" />
      </div>
      <div className={classes.help}>
        <Title order={1} size="h3">
          This page does not exist
        </Title>
        <Text c="dimmed">The link may be broken, or the page may have moved.</Text>
        <Group justify="center" gap="sm">
          <Button component={Link} href="/">
            Home
          </Button>
          <Button component={Link} href="/docs" variant="default">
            Documentation
          </Button>
          <Button variant="default" rightSection={<Kbd size="xs">⌘K</Kbd>} onClick={spotlight.open}>
            Search the docs
          </Button>
        </Group>
        <Credit />
      </div>
    </div>
  );
}

function Rethrow({ error }: { error: Error }): never {
  throw error;
}

/**
 * The error page: Next hands over `error` and `retry`, and the Guru catches the error again, for
 * real, in the classic red, so what 4.0.2 shipped works here: a click on the alert or its
 * Continue button (keyboard) continues, and so does Try again. Each one calls Next's `retry()`.
 */
export function GuruError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className={classes.screen} data-kind="error">
      <div className={classes.band}>
        <AmigaErrorBoundary
          showDetails={false}
          onReset={retry}
          formatGuru={(caught) => {
            const digest = (caught as Error & { digest?: string }).digest;
            return digest ? `#${digest}` : caught.message;
          }}
        >
          <Rethrow error={error} />
        </AmigaErrorBoundary>
      </div>
      <div className={classes.help}>
        <Title order={1} size="h3">
          Something went wrong
        </Title>
        <Text c="dimmed">
          This page hit an error while rendering. Try again, or start from the home page.
        </Text>
        <Group justify="center" gap="sm">
          <Button onClick={retry}>Try again</Button>
          <Button component={Link} href="/" variant="default">
            Home
          </Button>
        </Group>
        <Credit />
      </div>
    </div>
  );
}

/**
 * react-amiga-guru-meditation, the author's React error boundary that draws the Amiga's Guru
 * Meditation: announced in the banner, and the screen of this site's 404 and error pages. A new
 * announcement is a new version here: the banner's storage key follows it.
 */
export const GURU_VERSION = '4.0.2';

/** The component's demo, in the green phosphor theme its builder shares as `?t=` */
export const GURU_URL =
  'https://gfazioli.github.io/react-amiga-guru-meditation/?t=WyIjMzNmZjY2IiwiIzAwMWEwNiIsNiwxLjQsMTYsMjQsIm1vbm8iLGZhbHNlLHRydWVd';

/**
 * The banner on the docs pages scrolls Floppeek and the Guru. Closing it is remembered under this
 * key, apart from Floppeek's own (`FLOPPEEK_STORAGE_KEY`), so a reader who put Floppeek away
 * before still sees the Guru once, and nobody sees again what they closed.
 */
export const GURU_BANNER_KEY = `guru-${GURU_VERSION}`;
/** What `Banner` stores it under (`banner:` + its storage key), read by the Floppeek requester. */
export const GURU_STORAGE_KEY = `banner:${GURU_BANNER_KEY}`;

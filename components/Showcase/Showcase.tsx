import { FloppeekSlide } from '@/components/Floppeek/FloppeekSlide';
import { FLOPPEEK_SECTION_ID } from '@/components/Floppeek/floppeek';
import { GURU_SLIDE_ID } from '@/components/Guru/guru';
import { GuruSlide } from '@/components/Guru/GuruSlide';
import { ShowcaseCarousel, type ShowcaseSlide } from './ShowcaseCarousel';

/** Both slides are served: slide 1 shown, slide 2 beside it in the same grid cell, hidden by CSS */
const SLIDES: ShowcaseSlide[] = [
  { id: FLOPPEEK_SECTION_ID, name: 'Floppeek', short: 'Floppeek', content: <FloppeekSlide /> },
  { id: GURU_SLIDE_ID, name: 'Guru Meditation', short: 'Guru', content: <GuruSlide /> },
];

/**
 * The home page's last section: the author's other products, two slides that take turns,
 * Floppeek (a Mac app) and the Guru (a React library). After the library's own sections, so it
 * pushes none of them down. The rotation, its holds and its stops are ShowcaseCarousel's.
 *
 * Without JavaScript slide 1 is shown, as served; the `noscript` style shows both, one under
 * the other, and takes the controls away. That is why `inert` is never in the served HTML.
 */
export function Showcase() {
  return (
    <>
      <noscript>
        <style>
          {
            '[data-showcase-slides]{row-gap:56px}[data-showcase-slide]{grid-area:auto;opacity:1;visibility:visible}[data-showcase-controls]{display:none}'
          }
        </style>
      </noscript>
      <ShowcaseCarousel slides={SLIDES} />
    </>
  );
}

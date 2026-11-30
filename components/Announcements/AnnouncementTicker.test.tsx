import { FLOPPEEK_STORAGE_KEY, FLOPPEEK_URL } from '@/components/Floppeek/floppeek';
import { GURU_URL } from '@/components/Guru/guru';
import { render, screen } from '@/test-utils';
import { AnnouncementTicker } from './AnnouncementTicker';

describe('AnnouncementTicker', () => {
  beforeEach(() => window.localStorage.clear());

  // The scroller's copies are clones: assistive tech and the Tab key get the static line only
  it('gives each announcement one reachable link; the scroller is hidden and out of the Tab order', () => {
    render(<AnnouncementTicker />);
    expect(screen.getByRole('link', { name: /^Floppeek, Quick Look/ })).toHaveAttribute(
      'href',
      FLOPPEEK_URL
    );
    expect(
      screen.getByRole('link', { name: /^react-amiga-guru-meditation, the Amiga Guru/ })
    ).toHaveAttribute('href', GURU_URL);
    expect(screen.getAllByRole('link')).toHaveLength(2);
    const scroller = document.querySelector('.mantine-Marquee-root');
    expect(scroller).toHaveAttribute('aria-hidden', 'true');
    const copies = scroller?.querySelectorAll('a') ?? [];
    expect(copies.length).toBeGreaterThan(0);
    copies.forEach((a) => expect(a).toHaveAttribute('tabindex', '-1'));
  });

  it('drops the scroller for a reader who already closed Floppeek', () => {
    window.localStorage.setItem(FLOPPEEK_STORAGE_KEY, 'true');
    render(<AnnouncementTicker />);
    expect(document.querySelector('.mantine-Marquee-root')).toBeNull();
  });
});

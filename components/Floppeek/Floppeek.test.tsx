import userEvent from '@testing-library/user-event';
import { GURU_BANNER_KEY, GURU_STORAGE_KEY } from '@/components/Guru/guru';
import { Banner } from '@/components/shell/Banner/Banner';
import { render, screen } from '@/test-utils';
import {
  FLOPPEEK_BANNER_KEY,
  FLOPPEEK_BREW,
  FLOPPEEK_STORAGE_KEY,
  FLOPPEEK_URL,
  WORK_DISK_ROWS,
} from './floppeek';
import { FloppeekSection } from './FloppeekSection';

describe('Floppeek', () => {
  beforeEach(() => window.localStorage.clear());

  // The requester reads the banner's key itself: if the engine's Banner ever stores it under
  // another name, closing the banner stops silencing the requester
  it('writes, on closing the banner, the key the requester reads', async () => {
    render(<Banner storageKey={GURU_BANNER_KEY}>New: Floppeek</Banner>);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss the announcement' }));
    expect(window.localStorage.getItem(GURU_STORAGE_KEY)).toBe('true');
  });

  it("keeps Floppeek's own key apart, so a reader who closed it still sees the next announcement", () => {
    expect(FLOPPEEK_STORAGE_KEY).toBe(`banner:${FLOPPEEK_BANNER_KEY}`);
    expect(GURU_STORAGE_KEY).not.toBe(FLOPPEEK_STORAGE_KEY);
  });

  it('serves the section whole: the window open and every row of the listing', () => {
    render(<FloppeekSection />);
    expect(screen.getByRole('heading', { level: 2, name: 'Floppeek' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Floppeek/ })).toHaveAttribute(
      'href',
      FLOPPEEK_URL
    );
    expect(screen.getByText(FLOPPEEK_BREW)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Space/ })).toHaveAttribute('aria-expanded', 'true');
    const stage = document.querySelector('figure[data-state]');
    expect(stage).toHaveAttribute('data-state', 'open');
    expect(stage?.querySelectorAll('[style*="--i"]').length).toBe(WORK_DISK_ROWS.length + 6);
  });
});

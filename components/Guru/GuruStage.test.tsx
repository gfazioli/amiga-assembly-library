import { act, render, screen, userEvent } from '@/test-utils';
import { intersect, mockIntersectionObserver, mockMotion } from '@/test-utils/browser-mocks';
import { SlideContext } from '../Showcase/slide-context';
import { GuruStage } from './GuruStage';

// The key, not the library's own Continue button in a real alert
const key = (name: string) => {
  const el = document.querySelector('button[aria-controls="guru-screen"]') as HTMLElement;
  expect(el).toHaveTextContent(name);
  return el;
};
const preview = () => screen.queryByRole('img', { name: /The Guru Meditation alert/ });
const panel = () => screen.queryByRole('img', { name: /Dashboard, a small status panel/ });

describe('GuruStage', () => {
  let errors: jest.SpyInstance;

  beforeEach(() => {
    mockMotion(true);
    mockIntersectionObserver();
    window.location.hash = '';
    // React logs every error a boundary catches
    errors = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => errors.mockRestore());

  it('is served as the finished picture: the Guru forced on, a picture to assistive tech', () => {
    const { container } = render(<GuruStage />);
    expect(preview()).toBeInTheDocument();
    expect(preview()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('Guru Meditation number 00000003.44454D4F')
    );
    expect(container.querySelector('[role="alert"]')).toHaveTextContent('#00000003.44454D4F');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(); // aria-hidden: never announced
    expect(key('Continue')).toBeInTheDocument();
    expect(errors).not.toHaveBeenCalled();
  });

  it('goes preview, app, a real thrown error, app, from the key', async () => {
    const user = userEvent.setup();
    render(<GuruStage />);

    await user.click(key('Continue'));
    expect(screen.getByText('Nothing has thrown yet.')).toBeInTheDocument();
    expect(panel()).toBeInTheDocument();
    expect(preview()).not.toBeInTheDocument();

    await user.click(key('Throw an error'));
    // a real error, caught by the boundary: the alert is exposed, the picture wrappers are gone
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Guru Meditation: #00000003.44454D4F');
    expect(screen.queryByText('Nothing has thrown yet.')).not.toBeInTheDocument();
    expect(alert.closest('[aria-hidden]')).toBeNull();
    expect(alert.closest('[role="img"]')).toBeNull();
    expect(errors).toHaveBeenCalled();
    expect(key('Continue')).toBeInTheDocument();

    await user.click(key('Continue'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Nothing has thrown yet.')).toBeInTheDocument();
    expect(key('Throw an error')).toBeInTheDocument();
  });

  it('continues from a click on the forced Guru, and on the real one', async () => {
    const user = userEvent.setup();
    const { container } = render(<GuruStage />);
    await user.click(container.querySelector('[role="alert"]') as HTMLElement);
    expect(screen.getByText('Nothing has thrown yet.')).toBeInTheDocument();

    await user.click(key('Throw an error'));
    await user.click(screen.getByRole('alert'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Nothing has thrown yet.')).toBeInTheDocument();
  });

  it('moves focus from the alert Continue button to the key when it resets', async () => {
    const user = userEvent.setup();
    render(<GuruStage />);
    await user.click(key('Continue'));
    await user.click(key('Throw an error'));
    const cont = screen
      .getAllByRole('button', { name: 'Continue' })
      .find((b) => !b.className.includes('keyCap') && b.closest('[role="alert"]'));
    act(() => cont?.focus());
    await user.keyboard('{Enter}');
    expect(key('Throw an error')).toHaveFocus();
  });

  it('waits as Dashboard in a slide not shown, plays once settled and on screen, and puts the picture back on leaving', () => {
    jest.useFakeTimers();
    const slide = (active: boolean, settled: boolean) => (
      <SlideContext.Provider value={{ active, settled }}>
        <GuruStage />
      </SlideContext.Provider>
    );
    const { rerender, container } = render(slide(false, false));
    expect(panel()).toBeInTheDocument();
    const stage = container.querySelector('figure[data-state]') as HTMLElement;
    expect(stage).toHaveAttribute('data-state', 'app');

    rerender(<>{slide(true, false)}</>);
    intersect(stage, true);
    act(() => jest.advanceTimersByTime(2000));
    expect(panel()).toBeInTheDocument(); // not settled yet

    rerender(<>{slide(true, true)}</>);
    act(() => jest.advanceTimersByTime(899));
    expect(panel()).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(preview()).toBeInTheDocument();

    // the reader throws a real error, and leaves
    act(() => {
      key('Continue').click();
    });
    act(() => {
      key('Throw an error').click();
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    rerender(<>{slide(false, false)}</>);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(preview()).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('keeps its finished picture with reduced motion', () => {
    mockMotion(false);
    render(
      <SlideContext.Provider value={{ active: false, settled: false }}>
        <GuruStage />
      </SlideContext.Provider>
    );
    expect(preview()).toBeInTheDocument();
  });
});

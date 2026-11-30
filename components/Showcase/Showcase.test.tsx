import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { act, render, screen, userEvent } from '@/test-utils';
import { intersect, mockIntersectionObserver, mockMotion } from '@/test-utils/browser-mocks';
import { theme } from '../../theme';
import { DWELL, FADE } from './ShowcaseCarousel';
import { Showcase } from './Showcase';

const current = () => document.querySelector('[aria-current="true"]') as HTMLElement;
const slideOf = (name: RegExp) => screen.getByRole('group', { name, hidden: true });
const frame = () => document.querySelector('section > div') as HTMLElement;
const settle = () => act(() => jest.advanceTimersByTime(FADE));

function startRotation() {
  render(<Showcase />);
  intersect(frame(), true);
}

describe('Showcase', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockMotion(true);
    mockIntersectionObserver();
    window.location.hash = '';
  });

  afterEach(() => jest.useRealTimers());

  it('serves both slides, the first shown, and nothing inert', () => {
    const html = renderToString(
      <MantineProvider theme={theme} env="test">
        <Showcase />
      </MantineProvider>
    );
    expect(html).toContain('Also by the author');
    expect(html).toContain('id="floppeek"');
    expect(html).toContain('id="guru"');
    expect(html).toContain('Open the playground');
    expect(html).toContain('<noscript>');
    expect(html).not.toContain('inert');
    expect(html.match(/data-active/g)).toHaveLength(1);
  });

  it('makes the hidden slide inert once it is mounted', () => {
    render(<Showcase />);
    expect(slideOf(/Floppeek, 1 of 2/)).not.toHaveAttribute('inert');
    expect(slideOf(/Guru Meditation, 2 of 2/)).toHaveAttribute('inert');
    expect(current()).toHaveAccessibleName('Floppeek, slide 1 of 2');
  });

  it('advances after the dwell, from the slide having settled, and wraps', () => {
    startRotation();
    act(() => jest.advanceTimersByTime(DWELL - 1));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    act(() => jest.advanceTimersByTime(1));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    expect(slideOf(/Floppeek, 1 of 2/)).toHaveAttribute('inert');
    expect(slideOf(/Guru Meditation, 2 of 2/)).not.toHaveAttribute('inert');

    // the change takes 400 ms, then the dwell counts from zero
    settle();
    act(() => jest.advanceTimersByTime(DWELL - 1));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    act(() => jest.advanceTimersByTime(1));
    expect(current()).toHaveAccessibleName(/Floppeek/);
  });

  it('does not count while less than half of it is on screen', () => {
    render(<Showcase />);
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    intersect(frame(), true);
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
  });

  it('pauses and plays', async () => {
    startRotation();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('button', { name: 'Pause the slides' }));
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    await user.click(screen.getByRole('button', { name: 'Play the slides' }));
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
  });

  it('shows the slide a pick or an arrow chooses, and stays there until Play', async () => {
    startRotation();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('button', { name: /^Guru Meditation, slide 2/ }));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    expect(screen.getByRole('button', { name: 'Play the slides' })).toBeInTheDocument();
  });

  it('stops when the reader takes the controls inside a slide', async () => {
    startRotation();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('button', { name: 'Copy the Homebrew command' }));
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    expect(screen.getByRole('button', { name: 'Play the slides' })).toBeInTheDocument();
  });

  it('holds while keyboard focus is inside it, then counts from zero', async () => {
    startRotation();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.tab(); // Pause: never a hold
    expect(screen.getByRole('button', { name: 'Pause the slides' })).toHaveFocus();
    await user.tab(); // Previous
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    act(() => screen.getByRole('button', { name: 'Previous slide' }).blur());
    act(() => jest.advanceTimersByTime(0)); // focusout is read a tick later
    act(() => jest.advanceTimersByTime(DWELL - 1));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    act(() => jest.advanceTimersByTime(1));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
  });

  it('does not hold on the Pause button, so Play from the keyboard starts', async () => {
    startRotation();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.tab();
    await user.keyboard('{Enter}'); // Pause
    await user.keyboard('{Enter}'); // Play
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
  });

  it('holds under a pointer that moves, not under one that is parked', () => {
    startRotation();
    const move = (x: number) =>
      act(() => {
        frame().dispatchEvent(
          new MouseEvent('pointermove', { bubbles: true, screenX: x, screenY: 10 })
        );
      });
    move(10); // the first one only says where it is
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    settle();
    move(10); // a synthetic move after a scroll: same place
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    settle();
    move(30);
    act(() => jest.advanceTimersByTime(DWELL * 3));
    expect(current()).toHaveAccessibleName(/Floppeek/);
    act(() => {
      frame().dispatchEvent(new MouseEvent('pointerleave'));
    });
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
  });

  it('says the slide when the reader chooses one, and nothing when it changes by itself', async () => {
    startRotation();
    const status = () => document.querySelector('[aria-live="polite"]');
    expect(status()).toBeEmptyDOMElement();
    act(() => jest.advanceTimersByTime(DWELL));
    expect(status()).toBeEmptyDOMElement();
    settle();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(status()).toHaveTextContent('Slide 1 of 2: Floppeek');
    await user.click(screen.getByRole('button', { name: /^Guru Meditation, slide 2/ }));
    expect(status()).toHaveTextContent('Slide 2 of 2: Guru Meditation');
  });

  it('moves focus to the arriving pick when the leaving slide held it', async () => {
    startRotation();
    const copy = screen.getByRole('button', { name: 'Copy the Homebrew command' });
    act(() => copy.focus());
    window.location.hash = '#guru';
    act(() => {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('button', { name: /^Guru Meditation, slide 2/ })).toHaveFocus();
  });

  it('shows the slide a #guru link points to, at once, without stopping the rotation', () => {
    window.location.hash = '#guru';
    startRotation();
    expect(current()).toHaveAccessibleName(/Guru Meditation/);
    expect(document.querySelector('section')).toHaveAttribute('data-instant');
    expect(document.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement();
    settle();
    act(() => jest.advanceTimersByTime(DWELL));
    expect(current()).toHaveAccessibleName(/Floppeek/);
  });

  describe('with reduced motion', () => {
    beforeEach(() => mockMotion(false));

    it('never rotates, has no Pause button and changes at once', async () => {
      startRotation();
      expect(screen.queryByRole('button', { name: /the slides/ })).not.toBeInTheDocument();
      act(() => jest.advanceTimersByTime(DWELL * 3));
      expect(current()).toHaveAccessibleName(/Floppeek/);
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      await user.click(screen.getByRole('button', { name: 'Next slide' }));
      expect(current()).toHaveAccessibleName(/Guru Meditation/);
      expect(document.querySelector('section')).toHaveAttribute('data-instant');
      expect(document.querySelector('section')).not.toHaveAttribute('data-counting');
    });
  });
});

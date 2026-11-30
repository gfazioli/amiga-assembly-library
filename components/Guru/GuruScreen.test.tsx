import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test-utils';
import { GURU_URL } from './guru';
import { GuruError, GuruNotFound } from './GuruScreen';

describe('GuruScreen', () => {
  it('draws the 404 as a Guru Meditation, with the way home and the credit', () => {
    render(<GuruNotFound />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Page not found. Press left mouse button to continue.'
    );
    expect(screen.getByRole('alert')).toHaveTextContent('#00000404.4C4F5354');
    expect(
      screen.getByRole('heading', { level: 1, name: 'This page does not exist' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'react-amiga-guru-meditation' })).toHaveAttribute(
      'href',
      GURU_URL
    );
  });

  it('catches the error again on the error page, and a click on the alert calls reset', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const reset = jest.fn();
    render(<GuruError error={new Error('kaboom')} reset={reset} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Guru Meditation: kaboom');
    await userEvent.click(screen.getByRole('alert'));
    expect(reset).toHaveBeenCalled();
    spy.mockRestore();
  });
});

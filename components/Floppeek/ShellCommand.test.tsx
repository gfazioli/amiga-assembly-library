import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test-utils';
import { ShellCommand } from './ShellCommand';

describe('ShellCommand', () => {
  it('keeps the button named and says in a status line that the copy worked', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ShellCommand command="npm install x" label="Copy the npm command" />);

    expect(screen.getByRole('status')).toHaveTextContent('');
    await userEvent.click(screen.getByRole('button', { name: 'Copy the npm command' }));
    expect(writeText).toHaveBeenCalledWith('npm install x');
    expect(await screen.findByRole('status')).toHaveTextContent('Copied to the clipboard');
    expect(screen.getByRole('button', { name: 'Copy the npm command' })).toHaveTextContent(
      'Copied'
    );
  });
});

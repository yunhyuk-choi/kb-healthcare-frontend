import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from './Switch';

describe('Switch', () => {
  it('renders role="switch" with aria-checked reflecting `checked`', () => {
    const { rerender } = render(
      <Switch checked={false} onCheckedChange={() => {}} aria-label="토글" />,
    );
    const sw = screen.getByRole('switch', { name: '토글' });
    expect(sw).toHaveAttribute('aria-checked', 'false');

    rerender(<Switch checked onCheckedChange={() => {}} aria-label="토글" />);
    expect(screen.getByRole('switch', { name: '토글' })).toHaveAttribute('aria-checked', 'true');
  });

  it('calls onCheckedChange with the toggled value when clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch checked={false} onCheckedChange={onChange} label="완료" />);

    await user.click(screen.getByRole('switch', { name: '완료' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('respects disabled — no callback fires', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch checked onCheckedChange={onChange} aria-label="토글" disabled />);

    const sw = screen.getByRole('switch', { name: '토글' });
    expect(sw).toBeDisabled();
    await user.click(sw);
    expect(onChange).not.toHaveBeenCalled();
  });
});

import { render, screen, userEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { ThemeProvider } from '../../theme';
import { Checkbox } from './Checkbox';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

const impactAsync = Haptics.impactAsync as jest.Mock;

function renderCheckbox(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

beforeEach(() => impactAsync.mockClear());

describe('Checkbox', () => {
  it('is announced as a checkbox with its state', async () => {
    await renderCheckbox(<Checkbox checked accessibilityLabel="Select Jane" />);

    expect(screen.getByRole('checkbox', { name: 'Select Jane' })).toBeChecked();
  });

  it('reports the indeterminate state as partially checked', async () => {
    await renderCheckbox(<Checkbox checked="indeterminate" accessibilityLabel="Select all" />);

    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBePartiallyChecked();
  });

  it('toggles: false → true, true → false, indeterminate → true', async () => {
    const onCheckedChange = jest.fn();
    const user = userEvent.setup();
    const { rerender } = await renderCheckbox(
      <Checkbox checked={false} onCheckedChange={onCheckedChange} accessibilityLabel="Box" />,
    );

    await user.press(screen.getByRole('checkbox', { name: 'Box' }));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);

    await rerender(
      <ThemeProvider scheme="light">
        <Checkbox checked onCheckedChange={onCheckedChange} accessibilityLabel="Box" />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole('checkbox', { name: 'Box' }));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);

    await rerender(
      <ThemeProvider scheme="light">
        <Checkbox
          checked="indeterminate"
          onCheckedChange={onCheckedChange}
          accessibilityLabel="Box"
        />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole('checkbox', { name: 'Box' }));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it('toggles when its label is pressed and uses it as the name', async () => {
    const onCheckedChange = jest.fn();
    const user = userEvent.setup();
    await renderCheckbox(
      <Checkbox
        checked={false}
        onCheckedChange={onCheckedChange}
        label="Email me updates"
        description="About once a month"
      />,
    );

    expect(screen.getByRole('checkbox', { name: 'Email me updates' })).toHaveProp(
      'accessibilityHint',
      'About once a month',
    );
    await user.press(screen.getByText('Email me updates'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('ignores presses when disabled', async () => {
    const onCheckedChange = jest.fn();
    const user = userEvent.setup();
    await renderCheckbox(
      <Checkbox
        checked={false}
        disabled
        onCheckedChange={onCheckedChange}
        accessibilityLabel="Box"
      />,
    );

    const box = screen.getByRole('checkbox', { name: 'Box' });
    expect(box).toBeDisabled();
    await user.press(box);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('plays a haptic on toggle unless haptics is false', async () => {
    const user = userEvent.setup();
    const { rerender } = await renderCheckbox(
      <Checkbox checked={false} onCheckedChange={jest.fn()} accessibilityLabel="Box" />,
    );
    await user.press(screen.getByRole('checkbox', { name: 'Box' }));
    expect(impactAsync).toHaveBeenCalledTimes(1);

    impactAsync.mockClear();
    await rerender(
      <ThemeProvider scheme="light">
        <Checkbox
          checked={false}
          haptics={false}
          onCheckedChange={jest.fn()}
          accessibilityLabel="Box"
        />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole('checkbox', { name: 'Box' }));
    expect(impactAsync).not.toHaveBeenCalled();
  });
});

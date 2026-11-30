import { render, screen, userEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { ThemeProvider } from '../../theme';
import { Switch } from './Switch';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

const impactAsync = Haptics.impactAsync as jest.Mock;

function renderSwitch(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

beforeEach(() => impactAsync.mockClear());

describe('Switch', () => {
  it('is announced as a switch with its checked state', async () => {
    await renderSwitch(<Switch value accessibilityLabel="Wi-Fi" />);

    const toggle = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(toggle).toBeChecked();
    expect(toggle).toBeEnabled();
  });

  it('reports off when value is false', async () => {
    await renderSwitch(<Switch value={false} accessibilityLabel="Wi-Fi" />);

    expect(screen.getByRole('switch', { name: 'Wi-Fi' })).not.toBeChecked();
  });

  it('calls onValueChange with the opposite value when pressed', async () => {
    const onValueChange = jest.fn();
    const user = userEvent.setup();
    await renderSwitch(
      <Switch value={false} onValueChange={onValueChange} accessibilityLabel="Wi-Fi" />,
    );

    await user.press(screen.getByRole('switch', { name: 'Wi-Fi' }));

    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('ignores presses when disabled', async () => {
    const onValueChange = jest.fn();
    const user = userEvent.setup();
    await renderSwitch(
      <Switch value onValueChange={onValueChange} disabled accessibilityLabel="Wi-Fi" />,
    );

    const toggle = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(toggle).toBeDisabled();
    await user.press(toggle);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('uses the visible label as its name and toggles from anywhere on the row', async () => {
    const onValueChange = jest.fn();
    const user = userEvent.setup();
    await renderSwitch(
      <Switch
        value
        onValueChange={onValueChange}
        label="Low Power Mode"
        description="Reduces background activity"
      />,
    );

    const toggle = screen.getByRole('switch', { name: 'Low Power Mode' });
    expect(toggle).toHaveProp('accessibilityHint', 'Reduces background activity');
    await user.press(screen.getByText('Low Power Mode'));
    expect(onValueChange).toHaveBeenCalledWith(false);
  });

  it('plays a light haptic on toggle by default and not when haptics is false', async () => {
    const user = userEvent.setup();
    const { rerender } = await renderSwitch(
      <Switch value onValueChange={jest.fn()} accessibilityLabel="Wi-Fi" />,
    );

    await user.press(screen.getByRole('switch', { name: 'Wi-Fi' }));
    expect(impactAsync).toHaveBeenCalledTimes(1);

    impactAsync.mockClear();
    await rerender(
      <ThemeProvider scheme="light">
        <Switch value onValueChange={jest.fn()} haptics={false} accessibilityLabel="Wi-Fi" />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole('switch', { name: 'Wi-Fi' }));
    expect(impactAsync).not.toHaveBeenCalled();
  });
});

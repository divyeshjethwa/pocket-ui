import { act, render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeProvider } from '../../theme';
import { BottomSheet, type BottomSheetProps } from './BottomSheet';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

function sheet(props: Partial<BottomSheetProps> = {}) {
  return (
    <ThemeProvider scheme="light">
      <BottomSheet
        visible
        onClose={jest.fn()}
        title="Notifications"
        adaptive={false}
        testID="sheet"
        {...props}
      >
        <Text>Inside</Text>
      </BottomSheet>
    </ThemeProvider>
  );
}

describe('BottomSheet', () => {
  it('renders nothing while closed', async () => {
    await render(sheet({ visible: false }));
    expect(screen.queryByText('Inside')).not.toBeOnTheScreen();
  });

  it('shows its title as a heading, its content and a footer', async () => {
    await render(sheet({ footer: <Text>Footer action</Text> }));

    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeOnTheScreen();
    expect(screen.getByText('Inside')).toBeOnTheScreen();
    expect(screen.getByText('Footer action')).toBeOnTheScreen();
  });

  it('calls onClose from the close button', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    await render(sheet({ onClose }));

    await user.press(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose on a backdrop tap', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    await render(sheet({ onClose }));

    await user.press(screen.getByTestId('sheet-backdrop', { includeHiddenElements: true }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores the backdrop when not dismissible, and can hide the close button', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    await render(sheet({ onClose, dismissible: false, showCloseButton: false }));

    await user.press(screen.getByTestId('sheet-backdrop', { includeHiddenElements: true }));

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeOnTheScreen();
  });

  it('moves between detents from the grabber', async () => {
    const user = userEvent.setup();
    await render(sheet({ detents: ['medium', 'large'] }));

    const grabber = screen.getByRole('button', { name: 'Resize sheet' });
    expect(grabber).toHaveAccessibilityValue({ text: 'Half screen' });

    await user.press(grabber);
    expect(screen.getByRole('button', { name: 'Resize sheet' })).toHaveAccessibilityValue({
      text: 'Full screen',
    });
  });

  it('opens at initialDetent', async () => {
    await render(sheet({ detents: ['medium', 'large'], initialDetent: 'large' }));

    expect(screen.getByRole('button', { name: 'Resize sheet' })).toHaveAccessibilityValue({
      text: 'Full screen',
    });
  });

  it('has no resize control with a single detent', async () => {
    await render(sheet());
    expect(screen.queryByRole('button', { name: 'Resize sheet' })).not.toBeOnTheScreen();
  });

  it('becomes a dialog without a grabber on wide screens', async () => {
    // The test window is 750pt wide, above the 600pt breakpoint.
    await render(sheet({ adaptive: true, detents: ['medium', 'large'] }));

    expect(screen.getByText('Inside')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Resize sheet' })).not.toBeOnTheScreen();
  });

  it('unmounts its content after closing', async () => {
    jest.useFakeTimers();
    const { rerender } = await render(sheet());
    expect(screen.getByText('Inside')).toBeOnTheScreen();

    await rerender(sheet({ visible: false }));
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.queryByText('Inside')).not.toBeOnTheScreen();
    jest.useRealTimers();
  });
});

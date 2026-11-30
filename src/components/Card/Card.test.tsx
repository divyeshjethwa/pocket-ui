import { render, screen, userEvent, within } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { Text } from 'react-native';

import { ThemeProvider } from '../../theme';
import { Button } from '../Button';
import { Card } from './Card';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

const impactAsync = Haptics.impactAsync as jest.Mock;

function renderCard(ui: React.ReactElement, scheme: 'light' | 'dark' = 'light') {
  return render(<ThemeProvider scheme={scheme}>{ui}</ThemeProvider>);
}

beforeEach(() => impactAsync.mockClear());

describe('Card', () => {
  it('renders title, subtitle, media, body and footer', async () => {
    await renderCard(
      <Card
        title="Weekly summary"
        subtitle="Nov 24 – Nov 30"
        media={<Text>Media</Text>}
        footer={<Text>Footer</Text>}
      >
        <Text>Body</Text>
      </Card>,
    );

    for (const text of ['Weekly summary', 'Nov 24 – Nov 30', 'Media', 'Body', 'Footer']) {
      expect(screen.getByText(text)).toBeOnTheScreen();
    }
  });

  it('is not a button unless it has onPress', async () => {
    await renderCard(<Card title="Static" />);

    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });

  it('is a button named by its visible text when pressable, and calls onPress', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderCard(
      <Card title="Order #1042" onPress={onPress} accessibilityHint="Opens the order">
        <Text>2 items</Text>
      </Card>,
    );

    // The name includes all visible text, so voice control can match what's on screen.
    const card = screen.getByRole('button', { name: /Order #1042/ });
    expect(card).toHaveAccessibleName(/2 items/);
    expect(card).toHaveProp('accessibilityHint', 'Opens the order');
    await user.press(card);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses accessibilityLabel when given', async () => {
    await renderCard(
      <Card title="Order #1042" onPress={jest.fn()} accessibilityLabel="Open order 1042" />,
    );

    expect(screen.getByRole('button', { name: 'Open order 1042' })).toBeOnTheScreen();
  });

  it('keeps footer buttons outside the pressable area', async () => {
    const onPress = jest.fn();
    const onInstall = jest.fn();
    const user = userEvent.setup();
    await renderCard(
      <Card title="Update" onPress={onPress} footer={<Button onPress={onInstall}>Install</Button>}>
        <Text>Version 2.4</Text>
      </Card>,
    );

    const card = screen.getByRole('button', { name: /Update/ });
    expect(within(card).queryByRole('button', { name: 'Install' })).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Install' }));
    expect(onInstall).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('plays a light haptic on press by default and not when haptics is false', async () => {
    const user = userEvent.setup();
    const { rerender } = await renderCard(<Card title="Tap me" onPress={jest.fn()} />);

    await user.press(screen.getByRole('button', { name: /Tap me/ }));
    expect(impactAsync).toHaveBeenCalledTimes(1);

    impactAsync.mockClear();
    await rerender(
      <ThemeProvider scheme="light">
        <Card title="Tap me" onPress={jest.fn()} haptics={false} />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole('button', { name: /Tap me/ }));
    expect(impactAsync).not.toHaveBeenCalled();
  });

  it('uses a shadow in light mode and a border in dark for elevated cards', async () => {
    const { rerender } = await renderCard(<Card title="Elevated" testID="card" />);
    expect(screen.getByTestId('card')).toHaveStyle({ borderWidth: undefined });
    expect(screen.getByTestId('card').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ boxShadow: expect.any(String) })]),
    );

    await rerender(
      <ThemeProvider scheme="dark">
        <Card title="Elevated" testID="card" />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('card')).toHaveStyle({ borderWidth: 1 });
  });
});

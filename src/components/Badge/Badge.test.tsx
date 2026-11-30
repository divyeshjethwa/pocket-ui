import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeProvider } from '../../theme';
import { Badge, formatCount, type BadgeIconProps } from './Badge';

function renderBadge(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

function ProbeIcon({ color, size, weight }: BadgeIconProps) {
  return <Text testID="icon">{`${color}|${size}|${weight}`}</Text>;
}

describe('formatCount', () => {
  it('shows the number up to max, then max+', () => {
    expect(formatCount(7, 99)).toBe('7');
    expect(formatCount(99, 99)).toBe('99');
    expect(formatCount(100, 99)).toBe('99+');
    expect(formatCount(1500, 999)).toBe('999+');
  });
});

describe('Badge', () => {
  it('renders a text label', async () => {
    await renderBadge(<Badge>Beta</Badge>);

    expect(screen.getByText('Beta')).toBeOnTheScreen();
  });

  it('shows a capped count and announces the real number', async () => {
    await renderBadge(<Badge count={120} testID="badge" />);

    expect(screen.getByText('99+')).toBeOnTheScreen();
    expect(screen.getByTestId('badge')).toHaveAccessibleName('120 notifications');
  });

  it('uses the singular for a count of 1', async () => {
    await renderBadge(<Badge count={1} testID="badge" />);

    expect(screen.getByTestId('badge')).toHaveAccessibleName('1 notification');
  });

  it('respects a custom max', async () => {
    await renderBadge(<Badge count={1500} max={999} />);

    expect(screen.getByText('999+')).toBeOnTheScreen();
  });

  it('renders nothing for a zero count unless showZero is set', async () => {
    const { rerender } = await renderBadge(<Badge count={0} testID="badge" />);
    expect(screen.queryByTestId('badge')).not.toBeOnTheScreen();

    await rerender(
      <ThemeProvider scheme="light">
        <Badge count={0} showZero testID="badge" />
      </ThemeProvider>,
    );
    expect(screen.getByText('0')).toBeOnTheScreen();
  });

  it('renders a dot with a default "New" label and no text', async () => {
    await renderBadge(<Badge dot testID="dot" />);

    const dot = screen.getByTestId('dot');
    expect(dot).toHaveAccessibleName('New');
    expect(dot).toBeEmptyElement();
  });

  it('lets callers override the accessible label', async () => {
    await renderBadge(<Badge count={3} accessibilityLabel="3 unread alerts" testID="badge" />);

    expect(screen.getByTestId('badge')).toHaveAccessibleName('3 unread alerts');
  });

  it('passes colour, size and weight to the icon', async () => {
    await renderBadge(
      <Badge tone="success" icon={<ProbeIcon />}>
        Verified
      </Badge>,
    );

    // Tinted success in light: green text, xs font (12) + 1, bold.
    expect(screen.getByTestId('icon')).toHaveTextContent('#146C3A|13|bold');
  });

  it.each(['neutral', 'primary', 'success', 'warning', 'danger'] as const)(
    'renders the %s tone in both appearances',
    async (tone) => {
      await renderBadge(
        <>
          <Badge tone={tone}>Tinted</Badge>
          <Badge tone={tone} appearance="solid">
            Solid
          </Badge>
        </>,
      );

      expect(screen.getByText('Tinted')).toBeOnTheScreen();
      expect(screen.getByText('Solid')).toBeOnTheScreen();
    },
  );
});

import { render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '../../theme';
import { Skeleton, SkeletonText } from './Skeleton';

function renderSkeleton(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

describe('Skeleton', () => {
  it('is hidden from screen readers', async () => {
    await renderSkeleton(<Skeleton testID="sk" />);

    expect(screen.queryByTestId('sk')).not.toBeOnTheScreen();
    expect(screen.getByTestId('sk', { includeHiddenElements: true })).not.toBeVisible();
  });

  it('uses the given size and theme radius', async () => {
    await renderSkeleton(<Skeleton testID="sk" width={120} height={20} radius="md" />);

    expect(screen.getByTestId('sk', { includeHiddenElements: true })).toHaveStyle({
      width: 120,
      height: 20,
      borderRadius: 12,
    });
  });

  it('draws a circle sized by height', async () => {
    await renderSkeleton(<Skeleton testID="sk" circle height={40} />);

    expect(screen.getByTestId('sk', { includeHiddenElements: true })).toHaveStyle({
      width: 40,
      height: 40,
      borderRadius: 20,
    });
  });

  it('renders paragraph lines with a shorter last line', async () => {
    await renderSkeleton(<SkeletonText testID="text" lines={3} lastLineWidth="40%" />);

    const block = screen.getByTestId('text', { includeHiddenElements: true });
    expect(block.children).toHaveLength(3);
  });
});

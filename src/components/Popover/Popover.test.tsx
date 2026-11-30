import { render, screen, userEvent } from '@testing-library/react-native';
import { createRef } from 'react';
import { Text, type ViewInstance } from 'react-native';

import { ThemeProvider } from '../../theme';
import { Popover } from './Popover';

function renderPopover(visible: boolean, onClose = jest.fn()) {
  const anchorRef = createRef<ViewInstance>();
  return render(
    <ThemeProvider scheme="light">
      <Popover visible={visible} onClose={onClose} anchorRef={anchorRef} testID="pop">
        <Text>Inside</Text>
      </Popover>
    </ThemeProvider>,
  );
}

describe('Popover', () => {
  it('renders its content only when visible', async () => {
    const { rerender } = await renderPopover(false);
    expect(screen.queryByText('Inside')).not.toBeOnTheScreen();

    await rerender(
      <ThemeProvider scheme="light">
        <Popover visible onClose={jest.fn()} anchorRef={createRef()} testID="pop">
          <Text>Inside</Text>
        </Popover>
      </ThemeProvider>,
    );
    expect(screen.getByText('Inside')).toBeOnTheScreen();
  });

  it('calls onClose on an outside tap', async () => {
    const onClose = jest.fn();
    const user = userEvent.setup();
    await renderPopover(true, onClose);

    await user.press(screen.getByTestId('pop-backdrop', { includeHiddenElements: true }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

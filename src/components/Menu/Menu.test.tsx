import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '../../theme';
import { Button } from '../Button';
import { Menu, type MenuEntry } from './Menu';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

function renderMenu(items: MenuEntry[], extra: Partial<React.ComponentProps<typeof Menu>> = {}) {
  return render(
    <ThemeProvider scheme="light">
      <Menu
        accessibilityLabel="Actions"
        items={items}
        testID="menu"
        trigger={(props) => <Button {...props}>Open</Button>}
        {...extra}
      />
    </ThemeProvider>,
  );
}

describe('Menu', () => {
  it('is closed until the trigger is pressed', async () => {
    const user = userEvent.setup();
    await renderMenu([{ key: 'edit', label: 'Edit' }]);

    expect(screen.queryByText('Edit')).not.toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toBeOnTheScreen();
  });

  it('marks the trigger as expanded while open', async () => {
    const user = userEvent.setup();
    await renderMenu([{ key: 'edit', label: 'Edit' }]);
    const trigger = screen.getByRole('button', { name: 'Open' });

    await user.press(trigger);

    expect(trigger).toBeExpanded();
  });

  it('runs onSelect and closes when an item is chosen', async () => {
    const onSelect = jest.fn();
    const user = userEvent.setup();
    await renderMenu([{ key: 'edit', label: 'Edit', onSelect }]);

    await user.press(screen.getByRole('button', { name: 'Open' }));
    await user.press(screen.getByRole('menuitem', { name: 'Edit' }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menuitem', { name: 'Edit' })).not.toBeOnTheScreen();
  });

  it('ignores disabled items', async () => {
    const onSelect = jest.fn();
    const user = userEvent.setup();
    await renderMenu([{ key: 'mute', label: 'Mute', onSelect, disabled: true }]);

    await user.press(screen.getByRole('button', { name: 'Open' }));
    const item = screen.getByRole('menuitem', { name: 'Mute' });
    expect(item).toBeDisabled();
    await user.press(item);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('reports checked items in selection modes', async () => {
    const user = userEvent.setup();
    await renderMenu(
      [
        { key: 'name', label: 'Name', checked: false },
        { key: 'date', label: 'Date', checked: true },
      ],
      { selectionMode: 'single' },
    );

    await user.press(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('menuitem', { name: 'Date' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: true }),
    );
    expect(screen.getByRole('menuitem', { name: 'Name' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: false }),
    );
  });

  it('stays open after choosing in multiple mode', async () => {
    const onSelect = jest.fn();
    const user = userEvent.setup();
    await renderMenu([{ key: 'missed', label: 'Missed', onSelect }], {
      selectionMode: 'multiple',
    });

    await user.press(screen.getByRole('button', { name: 'Open' }));
    await user.press(screen.getByRole('menuitem', { name: 'Missed' }));

    expect(onSelect).toHaveBeenCalled();
    expect(screen.getByRole('menuitem', { name: 'Missed' })).toBeOnTheScreen();
  });

  it('closes on an outside tap', async () => {
    const user = userEvent.setup();
    await renderMenu([{ key: 'edit', label: 'Edit' }]);

    await user.press(screen.getByRole('button', { name: 'Open' }));
    await user.press(screen.getByTestId('menu-backdrop', { includeHiddenElements: true }));

    expect(screen.queryByRole('menuitem', { name: 'Edit' })).not.toBeOnTheScreen();
  });
});

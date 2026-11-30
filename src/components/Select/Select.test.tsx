import { render, screen, userEvent } from '@testing-library/react-native';
import { useState } from 'react';

import { ThemeProvider } from '../../theme';
import { Select, type SelectOption } from './Select';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

const options: SelectOption[] = [
  { label: 'India', value: 'IN' },
  { label: 'Japan', value: 'JP' },
  { label: 'Germany', value: 'DE', disabled: true },
];

function Single({ initial = null }: { initial?: string | null }) {
  const [value, setValue] = useState<string | null>(initial);
  return (
    <Select
      label="Country"
      placeholder="Choose a country"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  );
}

function Multi() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Select
      multiple
      label="Countries"
      placeholder="Any"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  );
}

function renderSelect(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

describe('Select', () => {
  it('names the trigger with its label and placeholder', async () => {
    await renderSelect(<Single />);

    expect(screen.getByRole('button', { name: 'Country, Choose a country' })).toBeOnTheScreen();
  });

  it('selects an option, closes, and shows it', async () => {
    const user = userEvent.setup();
    await renderSelect(<Single />);

    await user.press(screen.getByRole('button', { name: /Country/ }));
    await user.press(screen.getByRole('menuitem', { name: 'Japan' }));

    expect(screen.queryByRole('menuitem', { name: 'India' })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Country, Japan' })).toBeOnTheScreen();
  });

  it('checks the current option when opened', async () => {
    const user = userEvent.setup();
    await renderSelect(<Single initial="IN" />);

    await user.press(screen.getByRole('button', { name: /Country/ }));

    expect(screen.getByRole('menuitem', { name: 'India' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: true }),
    );
    expect(screen.getByRole('menuitem', { name: 'Germany' })).toBeDisabled();
  });

  it('toggles several values in multiple mode and stays open', async () => {
    const user = userEvent.setup();
    await renderSelect(<Multi />);

    await user.press(screen.getByRole('button', { name: /Countries/ }));
    await user.press(screen.getByRole('menuitem', { name: 'India' }));
    await user.press(screen.getByRole('menuitem', { name: 'Japan' }));

    expect(screen.getByRole('menuitem', { name: 'India' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: true }),
    );
    expect(screen.getByRole('menuitem', { name: 'Japan' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: true }),
    );
    expect(screen.getByRole('button', { name: 'Countries, India, Japan' })).toBeOnTheScreen();

    await user.press(screen.getByRole('menuitem', { name: 'India' }));
    expect(screen.getByRole('menuitem', { name: 'India' })).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: false }),
    );
  });

  it('shows an error under the field', async () => {
    await renderSelect(
      <Select
        label="Country"
        options={options}
        value={null}
        onValueChange={() => {}}
        error="Pick a country"
      />,
    );

    expect(screen.getByText('Pick a country')).toBeOnTheScreen();
  });

  it('compact variant uses accessibilityLabel and the value as its name', async () => {
    await renderSelect(
      <Select
        variant="compact"
        accessibilityLabel="Rows per page"
        options={[10, 25].map((n) => ({ label: String(n), value: n }))}
        value={25}
        onValueChange={() => {}}
      />,
    );

    expect(screen.getByRole('button', { name: 'Rows per page, 25' })).toBeOnTheScreen();
  });
});

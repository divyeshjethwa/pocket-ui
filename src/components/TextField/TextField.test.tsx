import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { useState } from 'react';
import { Text } from 'react-native';

import { ThemeProvider } from '../../theme';
import { TextField, type TextFieldIconProps, type TextFieldProps } from './TextField';

function renderField(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

/** A field that owns its value, like an app would. */
function Stateful(props: Omit<TextFieldProps, 'value'> & { initial?: string }) {
  const { initial = '', ...rest } = props;
  const [value, setValue] = useState(initial);
  return <TextField {...rest} value={value} onChangeText={setValue} />;
}

function ProbeIcon({ color, size }: TextFieldIconProps) {
  return <Text testID="icon">{`${color}|${size}`}</Text>;
}

describe('TextField', () => {
  it('shows its label and uses it as the accessible name', async () => {
    await renderField(<TextField label="Email" value="" />);

    expect(screen.getByText('Email')).toBeOnTheScreen();
    expect(screen.getByLabelText('Email')).toBeOnTheScreen();
  });

  it('calls onChangeText as the user types', async () => {
    const user = userEvent.setup();
    await renderField(<Stateful label="Name" />);

    await user.type(screen.getByLabelText('Name'), 'Jane');

    expect(screen.getByLabelText('Name')).toHaveDisplayValue('Jane');
  });

  it('shows helper text, and the error instead when there is one', async () => {
    const { rerender } = await renderField(
      <TextField label="Email" value="jane@" helperText="We never share it." />,
    );
    expect(screen.getByText('We never share it.')).toBeOnTheScreen();

    await rerender(
      <ThemeProvider scheme="light">
        <TextField label="Email" value="jane@" helperText="We never share it." error="Not valid" />
      </ThemeProvider>,
    );
    expect(screen.getByText('Not valid')).toBeOnTheScreen();
    expect(screen.queryByText('We never share it.')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Email')).toHaveProp('aria-invalid', true);
  });

  it('describes the field with its helper or error text', async () => {
    await renderField(<TextField label="Email" value="x" error="Not valid" />);

    expect(screen.getByLabelText('Email')).toHaveProp('accessibilityHint', 'Not valid');
  });

  it('shows a clear button while focused with text, and clears the field', async () => {
    const user = userEvent.setup();
    await renderField(<Stateful label="Search" initial="buttons" />);
    const input = screen.getByLabelText('Search');

    expect(screen.queryByRole('button', { name: 'Clear text' })).not.toBeOnTheScreen();
    await fireEvent(input, 'focus');
    await user.press(screen.getByRole('button', { name: 'Clear text' }));

    expect(input).toHaveDisplayValue('');
  });

  it('does not show a clear button when clearButton is false', async () => {
    await renderField(<Stateful label="Search" initial="buttons" clearButton={false} />);

    await fireEvent(screen.getByLabelText('Search'), 'focus');

    expect(screen.queryByRole('button', { name: 'Clear text' })).not.toBeOnTheScreen();
  });

  it('hides password text and toggles it with the show/hide button', async () => {
    const user = userEvent.setup();
    await renderField(<TextField label="Password" value="secret" secureTextEntry />);
    const input = screen.getByLabelText('Password');

    expect(input).toHaveProp('secureTextEntry', true);
    await user.press(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveProp('secureTextEntry', false);
    await user.press(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveProp('secureTextEntry', true);
  });

  it('is not editable when disabled', async () => {
    await renderField(<TextField label="Account ID" value="PUI-1" disabled />);

    expect(screen.getByLabelText('Account ID')).toHaveProp('editable', false);
  });

  it('passes colour and size to icons', async () => {
    await renderField(<TextField label="Search" value="" leftIcon={<ProbeIcon />} />);

    expect(screen.getByTestId('icon')).toHaveTextContent('#5C5C78|20');
  });

  it('passes TextInput props through', async () => {
    await renderField(<TextField label="Email" value="" keyboardType="email-address" />);

    expect(screen.getByLabelText('Email')).toHaveProp('keyboardType', 'email-address');
  });
});

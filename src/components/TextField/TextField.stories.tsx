import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { At, MagnifyingGlass, User } from 'phosphor-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '../Button';
import { TextField, type TextFieldProps } from './TextField';

/** Keeps its own text so you can type in Storybook, while following the `value` control. */
function Controlled(props: TextFieldProps) {
  const [value, setValue] = useState(props.value);
  const [lastProp, setLastProp] = useState(props.value);
  if (props.value !== lastProp) {
    setLastProp(props.value);
    setValue(props.value);
  }
  return (
    <TextField
      {...props}
      value={value}
      onChangeText={(text) => {
        setValue(text);
        props.onChangeText?.(text);
      }}
    />
  );
}

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: {
    label: 'Name',
    value: '',
    placeholder: 'Jane Appleseed',
    disabled: false,
    clearButton: true,
    secureTextEntry: false,
  },
  argTypes: {
    onChangeText: { action: 'changed' },
    leftIcon: { control: false },
    rightIcon: { control: false },
    style: { control: false },
  },
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 380 }}>
        <Story />
      </View>
    ),
  ],
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'A labelled text field in the iOS filled style. Label above, helper or error text below (errors are announced to screen readers), a clear (×) button while typing, and an optional password show/hide toggle. Passes through every TextInput prop, such as `keyboardType` and `autoComplete`.',
      },
    },
  },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Type, then focus the field to see the clear button. */
export const Playground: Story = {};

export const Filled: Story = { args: { value: 'Jane Appleseed' } };

export const WithHelperText: Story = {
  args: {
    label: 'Username',
    value: 'jane',
    helperText: 'Letters, numbers and underscores only.',
    leftIcon: <User />,
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    value: 'jane@',
    error: 'Enter a full email address, like jane@example.com.',
    leftIcon: <At />,
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
};

export const Disabled: Story = {
  args: { label: 'Account ID', value: 'PUI-20481', disabled: true },
};

export const Search: Story = {
  args: {
    label: 'Search',
    value: '',
    placeholder: 'Components, tokens…',
    leftIcon: <MagnifyingGlass />,
    returnKeyType: 'search',
  },
};

/** Password mode with a show/hide button. */
export const Password: Story = {
  args: {
    label: 'Password',
    value: 'correct horse battery',
    secureTextEntry: true,
    helperText: 'At least 12 characters.',
    autoComplete: 'current-password',
  },
};

export const Multiline: Story = {
  args: {
    label: 'Notes',
    value: '',
    placeholder: 'Anything we should know?',
    multiline: true,
    helperText: 'Optional.',
  },
};

/** A small sign-up form with live email validation. */
export const SignUpForm: Story = {
  render: () => <SignUpExample />,
};

function SignUpExample() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const emailError =
    email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? 'Enter a full email address, like jane@example.com.'
      : undefined;
  const passwordError =
    password.length > 0 && password.length < 12 ? 'Use at least 12 characters.' : undefined;
  const canSubmit = name && email && password && !emailError && !passwordError;

  return (
    <View style={{ gap: 16 }}>
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Jane Appleseed"
        autoComplete="name"
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="jane@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={emailError}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        helperText="At least 12 characters."
        error={passwordError}
      />
      <Button fullWidth size="lg" disabled={!canSubmit}>
        Create account
      </Button>
    </View>
  );
}

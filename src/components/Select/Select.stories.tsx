import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Select, type SelectOption } from './Select';

const countries: SelectOption[] = [
  { label: 'India', value: 'IN' },
  { label: 'United Kingdom', value: 'GB' },
  { label: 'United States', value: 'US' },
  { label: 'Germany', value: 'DE' },
  { label: 'Japan', value: 'JP' },
];

const meta = {
  title: 'Components/Select',
  component: Select,
  args: {
    label: 'Country',
    options: countries,
    value: null,
    onValueChange: () => {},
    placeholder: 'Choose a country',
  },
  argTypes: {
    options: { control: false },
    value: { control: false },
    style: { control: false },
  },
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 380, minHeight: 360 }}>
        <Story />
      </View>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Pick one or several values from an iOS-style pop-up menu. `field` looks like TextField (label, helper, error); `compact` is a small pill for toolbars and table footers. The trigger shows the iOS up-and-down chevron and is announced with its label and current value.',
      },
    },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Field: Story = {
  render: () => <SingleExample />,
};

export const WithValueAndHelper: Story = {
  render: () => <SingleExample initial="GB" helperText="Used for your phone number format." />,
};

export const WithError: Story = {
  render: () => <SingleExample error="Choose the country you're calling from." />,
};

export const Disabled: Story = {
  render: () => <SingleExample initial="IN" disabled />,
};

/** Several values: the menu stays open; the trigger summarises the choice. */
export const Multiple: Story = {
  render: () => <MultipleExample />,
};

/** The compact pill, as used for "Rows per page" in a table footer. */
export const Compact: Story = {
  render: () => <CompactExample />,
};

function SingleExample(props: {
  initial?: string;
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState<string | null>(props.initial ?? null);
  return (
    <Select
      label={props.label ?? 'Country'}
      placeholder={props.placeholder ?? 'Choose a country'}
      options={countries}
      value={value}
      onValueChange={setValue}
      helperText={props.helperText}
      error={props.error}
      disabled={props.disabled}
    />
  );
}

function MultipleExample() {
  const [value, setValue] = useState<string[]>(['missed']);
  return (
    <Select
      multiple
      label="Call types"
      placeholder="All calls"
      options={[
        { label: 'Incoming', value: 'incoming' },
        { label: 'Outgoing', value: 'outgoing' },
        { label: 'Missed', value: 'missed' },
        { label: 'Voicemail', value: 'voicemail' },
      ]}
      value={value}
      onValueChange={setValue}
    />
  );
}

function CompactExample() {
  const theme = useTheme();
  const [size, setSize] = useState(25);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
      <Text
        style={{
          color: theme.colors.textMuted,
          fontFamily: theme.typography.families.body,
          fontSize: theme.typography.sizes.sm,
        }}
      >
        Rows per page
      </Text>
      <Select
        variant="compact"
        accessibilityLabel="Rows per page"
        options={[10, 25, 50, 100].map((n) => ({ label: String(n), value: n }))}
        value={size}
        onValueChange={setSize}
      />
    </View>
  );
}

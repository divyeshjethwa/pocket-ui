import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme';
import { Checkbox, type CheckboxProps, type CheckedState } from './Checkbox';

/** Keeps its own state so it toggles in Storybook, while following the `checked` control. */
function Controlled(props: CheckboxProps) {
  const [checked, setChecked] = useState<CheckedState>(props.checked);
  const [lastProp, setLastProp] = useState(props.checked);
  if (props.checked !== lastProp) {
    setLastProp(props.checked);
    setChecked(props.checked);
  }
  return (
    <Checkbox
      {...props}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        props.onCheckedChange?.(next);
      }}
    />
  );
}

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: {
    checked: true,
    label: 'Email me product updates',
    disabled: false,
    haptics: true,
  },
  argTypes: {
    checked: { control: 'inline-radio', options: [true, false, 'indeterminate'] },
    onCheckedChange: { action: 'changed' },
    style: { control: false },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'A checkbox with a spring "pop" when checked, an indeterminate state for "some selected", and keyboard support on web (Space toggles). Give it a `label` for a tappable row, or an `accessibilityLabel` when it stands alone, e.g. in a table row.',
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Try every prop from the Controls panel, or click it. */
export const Playground: Story = {};

/** Checked, unchecked and indeterminate, standalone. */
export const States: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', gap: 20 }}>
      <Controlled checked accessibilityLabel="Checked" />
      <Controlled checked={false} accessibilityLabel="Unchecked" />
      <Controlled checked="indeterminate" accessibilityLabel="Some selected" />
      <Controlled checked disabled accessibilityLabel="Disabled checked" />
      <Controlled checked={false} disabled accessibilityLabel="Disabled unchecked" />
    </View>
  ),
};

export const WithDescription: Story = {
  args: {
    checked: false,
    label: 'Share call logs with my team',
    description: 'Teammates can see the number, duration and time of your calls.',
  },
};

/** A parent box that reflects its children: all, none, or some (indeterminate). */
export const SelectAll: Story = {
  render: () => <SelectAllExample />,
};

function SelectAllExample() {
  const theme = useTheme();
  const items = ['Contacts', 'Call logs', 'Voicemail'];
  const [selected, setSelected] = useState<string[]>(['Contacts']);
  const all: CheckedState =
    selected.length === items.length ? true : selected.length === 0 ? false : 'indeterminate';
  return (
    <View style={{ maxWidth: 360, gap: theme.spacing.xs }}>
      <Checkbox
        label="Export everything"
        checked={all}
        onCheckedChange={(next) => setSelected(next ? items : [])}
      />
      <View style={{ paddingLeft: theme.spacing.xl }}>
        {items.map((item) => (
          <Checkbox
            key={item}
            label={item}
            checked={selected.includes(item)}
            onCheckedChange={(next) =>
              setSelected((s) => (next ? [...s, item] : s.filter((x) => x !== item)))
            }
          />
        ))}
      </View>
    </View>
  );
}

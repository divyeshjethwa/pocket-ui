import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme';
import { Switch, type SwitchProps } from './Switch';

/** Keeps the switch's own state so it toggles in Storybook, while still following the `value` control. */
function Controlled(props: SwitchProps) {
  const [value, setValue] = useState(props.value);
  // Follow the `value` control when it changes (React's "adjust state during render" pattern).
  const [lastProp, setLastProp] = useState(props.value);
  if (props.value !== lastProp) {
    setLastProp(props.value);
    setValue(props.value);
  }
  return (
    <Switch
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange?.(next);
      }}
    />
  );
}

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: {
    value: true,
    accessibilityLabel: 'Wi-Fi',
    disabled: false,
    stateLabels: false,
    haptics: true,
  },
  argTypes: {
    onValueChange: { action: 'changed' },
    style: { control: false },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'An iOS-style on/off switch (51×31pt). The thumb springs across, plays a light haptic tap on device, and fades instead of sliding when Reduce Motion is on. Give it a `label` to make a Settings-style row where the whole row is tappable.',
      },
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Try every prop from the Controls panel, or click the switch. */
export const Playground: Story = {};

export const On: Story = { args: { value: true } };

export const Off: Story = { args: { value: false } };

export const Disabled: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <Controlled {...args} value disabled accessibilityLabel="Disabled on" />
      <Controlled {...args} value={false} disabled accessibilityLabel="Disabled off" />
    </View>
  ),
};

/** iOS's On/Off Labels accessibility setting: state isn't shown by colour alone. */
export const StateLabels: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <Controlled {...args} value stateLabels accessibilityLabel="Labels on" />
      <Controlled {...args} value={false} stateLabels accessibilityLabel="Labels off" />
    </View>
  ),
};

/** Settings-style rows: tapping anywhere on a row toggles it. */
export const SettingsRows: Story = {
  render: (args) => <SettingsExample {...args} />,
};

function SettingsExample(args: SwitchProps) {
  const theme = useTheme();
  const rows: { label: string; description?: string; value: boolean; disabled?: boolean }[] = [
    { label: 'Airplane Mode', value: false },
    { label: 'Wi-Fi', value: true },
    {
      label: 'Low Power Mode',
      description: 'Reduces background activity until you can fully charge.',
      value: false,
    },
    { label: 'Managed by your organisation', value: true, disabled: true },
  ];
  return (
    <View
      style={{
        maxWidth: 420,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radii.md,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      {rows.map((row, i) => (
        <View
          key={row.label}
          style={{
            borderBottomWidth: i < rows.length - 1 ? 1 : 0,
            borderColor: theme.colors.border,
            paddingVertical: theme.spacing.xs,
          }}
        >
          <Controlled
            {...args}
            accessibilityLabel={undefined}
            label={row.label}
            description={row.description}
            value={row.value}
            disabled={row.disabled}
          />
        </View>
      ))}
    </View>
  );
}

import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useRef, useState } from 'react';
import { Text, View, type ViewInstance } from 'react-native';

import { useTheme } from '../../theme';
import { Button } from '../Button';
import { Popover } from './Popover';

const meta = {
  title: 'Components/Popover',
  component: Popover,
  args: {
    visible: false,
    onClose: () => {},
    anchorRef: { current: null },
    children: null,
  },
  argTypes: {
    anchorRef: { control: false },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'The anchored floating panel behind Menu and Select, also usable on its own (e.g. a filter panel). Opens below its anchor, flips above when there is no room, stays on screen, and closes on an outside tap or Escape.',
      },
    },
  },
  decorators: [
    (Story) => (
      <View style={{ minHeight: 260 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => <BasicExample />,
};

function BasicExample() {
  const theme = useTheme();
  const anchorRef = useRef<ViewInstance | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <View ref={anchorRef} collapsable={false} style={{ alignSelf: 'flex-start' }}>
      <Button variant="secondary" hasPopup expanded={open} onPress={() => setOpen(true)}>
        {"What's new?"}
      </Button>
      <Popover
        visible={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        minWidth={260}
        accessibilityLabel="What's new"
      >
        <View style={{ padding: theme.spacing.lg, gap: theme.spacing.xs }}>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.families.heading,
              fontSize: theme.typography.sizes.md,
              fontWeight: theme.typography.weights.semibold,
            }}
          >
            Version 2.4
          </Text>
          <Text
            style={{
              color: theme.colors.textMuted,
              fontFamily: theme.typography.families.body,
              fontSize: theme.typography.sizes.sm,
            }}
          >
            Faster search, and widgets now follow dark mode.
          </Text>
        </View>
      </Popover>
    </View>
  );
}

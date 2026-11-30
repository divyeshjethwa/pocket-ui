import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import {
  Copy,
  DotsThree,
  PencilSimple,
  ShareNetwork,
  SortAscending,
  Trash,
} from 'phosphor-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '../Button';
import { Menu } from './Menu';

const meta = {
  title: 'Components/Menu',
  component: Menu,
  args: {
    accessibilityLabel: 'Actions',
    items: [],
    trigger: () => <View />,
  },
  argTypes: {
    items: { control: false },
    trigger: { control: false },
  },
  decorators: [
    (Story) => (
      <View style={{ minHeight: 320 }}>
        <Story />
      </View>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'An iOS-style pop-up menu anchored to its trigger, with checkmarks, red destructive items, icons and separators. On web it follows the ARIA menu pattern: arrow keys, Home/End, Enter or Space, Escape or Tab to close, focus back on the trigger. Pass any pressable as the trigger through the `trigger` render prop.',
      },
    },
  },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Row actions: icons on the right, a separator, and a destructive item. */
export const Actions: Story = {
  render: () => (
    <Menu
      accessibilityLabel="Contact actions"
      trigger={(props) => (
        <Button {...props} variant="secondary" leftIcon={<DotsThree />}>
          Actions
        </Button>
      )}
      items={[
        { key: 'edit', label: 'Edit', icon: <PencilSimple /> },
        { key: 'duplicate', label: 'Duplicate', icon: <Copy /> },
        { key: 'share', label: 'Share', icon: <ShareNetwork /> },
        'separator',
        { key: 'delete', label: 'Delete', icon: <Trash />, destructive: true },
      ]}
    />
  ),
};

/** Single choice with a checkmark, e.g. "Sort by". */
export const SingleChoice: Story = {
  render: () => <SortExample />,
};

/** Several choices; the menu stays open while you pick. */
export const MultipleChoice: Story = {
  render: () => <FilterExample />,
};

/** Aligned to the trigger's right edge. */
export const AlignEnd: Story = {
  render: () => (
    <View style={{ alignItems: 'flex-end', maxWidth: 420 }}>
      <Menu
        accessibilityLabel="More"
        placement="bottom-end"
        trigger={(props) => (
          <Button {...props} variant="ghost" accessibilityLabel="More" leftIcon={<DotsThree />}>
            More
          </Button>
        )}
        items={[
          { key: 'archive', label: 'Archive' },
          { key: 'mute', label: 'Mute', disabled: true },
          { key: 'report', label: 'Report', destructive: true },
        ]}
      />
    </View>
  ),
};

function SortExample() {
  const [sort, setSort] = useState('date');
  const options = [
    { key: 'name', label: 'Name' },
    { key: 'date', label: 'Date' },
    { key: 'duration', label: 'Duration' },
  ];
  return (
    <Menu
      accessibilityLabel="Sort by"
      selectionMode="single"
      trigger={(props) => (
        <Button {...props} variant="secondary" leftIcon={<SortAscending />}>
          {`Sort: ${options.find((o) => o.key === sort)?.label}`}
        </Button>
      )}
      items={options.map((o) => ({
        ...o,
        checked: o.key === sort,
        onSelect: () => setSort(o.key),
      }))}
    />
  );
}

function FilterExample() {
  const [types, setTypes] = useState<string[]>(['missed']);
  const options = [
    { key: 'incoming', label: 'Incoming' },
    { key: 'outgoing', label: 'Outgoing' },
    { key: 'missed', label: 'Missed' },
  ];
  const toggle = (key: string) =>
    setTypes((t) => (t.includes(key) ? t.filter((x) => x !== key) : [...t, key]));
  return (
    <Menu
      accessibilityLabel="Call types"
      selectionMode="multiple"
      trigger={(props) => (
        <Button {...props} variant="secondary">
          {`Call types (${types.length})`}
        </Button>
      )}
      items={options.map((o) => ({
        ...o,
        checked: types.includes(o.key),
        onSelect: () => toggle(o.key),
      }))}
    />
  );
}

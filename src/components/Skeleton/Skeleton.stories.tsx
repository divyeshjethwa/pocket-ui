import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';

import { useTheme } from '../../theme';
import { Card } from '../Card';
import { Skeleton, SkeletonText } from './Skeleton';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  args: {
    width: 240,
    height: 16,
    radius: 'sm',
    circle: false,
  },
  argTypes: {
    radius: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg', 'pill'] },
    style: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A loading placeholder in the shape of the content to come. It pulses gently, stays still when Reduce Motion is on, and is hidden from screen readers. The component showing it should announce that it's loading instead (the Table sets `aria-busy`).",
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Shapes: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Skeleton circle height={44} />
      <Skeleton width={120} height={20} />
      <Skeleton width={80} height={28} radius="pill" />
      <Skeleton width={96} height={64} radius="md" />
    </View>
  ),
};

export const Paragraph: Story = {
  render: () => (
    <View style={{ maxWidth: 360 }}>
      <SkeletonText lines={4} />
    </View>
  ),
};

/** A contact list while it loads. */
export const ListRows: Story = {
  render: () => <ListExample />,
};

/** A card while it loads. */
export const LoadingCard: Story = {
  render: () => (
    <View style={{ maxWidth: 360 }}>
      <Card>
        <View style={{ gap: 12 }}>
          <Skeleton height={140} radius="md" />
          <Skeleton width="70%" height={20} />
          <SkeletonText lines={2} />
        </View>
      </Card>
    </View>
  ),
};

function ListExample() {
  const theme = useTheme();
  return (
    <View style={{ maxWidth: 420, gap: theme.spacing.lg }}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Skeleton circle height={40} />
          <View style={{ flex: 1, gap: theme.spacing.xs }}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="35%" height={12} />
          </View>
          <Skeleton width={56} height={22} radius="pill" />
        </View>
      ))}
    </View>
  );
}

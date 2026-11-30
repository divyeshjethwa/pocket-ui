import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Headphones, Package, Plant, Sparkle } from 'phosphor-react-native';
import type { ComponentType, ReactNode } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Card, type CardVariant } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: {
    title: 'Weekly summary',
    subtitle: 'Nov 24 – Nov 30',
    variant: 'elevated',
    haptics: true,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['elevated', 'outlined', 'filled'] },
    onPress: { action: 'pressed' },
    media: { control: false },
    footer: { control: false },
    style: { control: false },
  },
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 420 }}>
        <Story />
      </View>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A container for related content: optional edge-to-edge media, a title and subtitle, a body and a footer. `elevated` cards use a soft shadow in light mode and a subtle border in dark. With `onPress` the content becomes pressable (spring + haptic, announced as a button) while footer actions stay separate, so buttons are never nested inside a button.',
      },
    },
  },
  render: (args) => (
    <Card {...args}>
      <Body>You closed 12 tasks and shipped 3 components this week.</Body>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Try every prop from the Controls panel. */
export const Playground: Story = {};

/** The three surface styles. */
export const Variants: Story = {
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 900 }}>
        <Story />
      </View>
    ),
  ],
  render: () => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      {(['elevated', 'outlined', 'filled'] as CardVariant[]).map((variant) => (
        <Card
          key={variant}
          variant={variant}
          title={variant.charAt(0).toUpperCase() + variant.slice(1)}
          subtitle="Card variant"
          style={{ width: 240 }}
        >
          <Body>Surface styles share the same padding and radius.</Body>
        </Card>
      ))}
    </View>
  ),
};

export const WithMedia: Story = {
  args: {
    title: 'Grow a herb garden',
    subtitle: '6 min read',
    media: <MediaArt Icon={Plant} />,
  },
};

/** Footer actions sit outside the pressable area. */
export const WithFooter: Story = {
  args: {
    title: 'Update available',
    subtitle: 'Version 2.4 · 18 MB',
    footer: (
      <>
        <Button variant="secondary" size="sm">
          Later
        </Button>
        <Button size="sm">Install</Button>
      </>
    ),
  },
  render: (args) => (
    <Card {...args}>
      <Body>Includes faster search and a new dark mode for widgets.</Body>
    </Card>
  ),
};

/** Pressable cards in a list, like iOS order rows. */
export const Pressable: Story = {
  render: (args) => (
    <View style={{ gap: 12 }}>
      {[
        { id: '#1042', status: 'Delivered', tone: 'success' as const, items: '2 items · $48.00' },
        { id: '#1043', status: 'On the way', tone: 'primary' as const, items: '1 item · $129.00' },
        { id: '#1044', status: 'Delayed', tone: 'warning' as const, items: '3 items · $22.50' },
      ].map((order) => (
        <Card
          key={order.id}
          variant={args.variant}
          onPress={args.onPress}
          title={`Order ${order.id}`}
          subtitle={order.items}
          accessibilityHint="Opens the order details"
        >
          <Badge tone={order.tone}>{order.status}</Badge>
        </Card>
      ))}
    </View>
  ),
};

/** Card, Badge and Button together. */
export const ProductCard: Story = {
  args: {
    title: 'Studio headphones',
    subtitle: 'Wireless · 40h battery',
    media: <MediaArt Icon={Headphones} />,
    footer: (
      <>
        <Button size="sm" leftIcon={<Package />}>
          Add to bag
        </Button>
        <Button size="sm" variant="ghost">
          Details
        </Button>
      </>
    ),
  },
  render: (args) => (
    <Card {...args}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Badge tone="success" icon={<Sparkle />}>
          New
        </Badge>
        <Badge tone="neutral">Free delivery</Badge>
      </View>
      <Body>$249.00</Body>
    </Card>
  ),
};

function Body({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <Text
      style={{
        color: theme.colors.text,
        fontFamily: theme.typography.families.body,
        fontSize: theme.typography.sizes.md,
        lineHeight: theme.typography.sizes.md * theme.typography.lineHeights.normal,
      }}
    >
      {children}
    </Text>
  );
}

/** Props a Phosphor icon component accepts. */
type IconComponent = ComponentType<{ color?: string; size?: number; weight?: 'duotone' }>;

/** Decorative stand-in for a photo, drawn from theme colours (no network needed). */
function MediaArt({ Icon }: { Icon: IconComponent }) {
  const theme = useTheme();
  return (
    <View
      aria-hidden
      style={{
        height: 150,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          width: 220,
          height: 220,
          borderRadius: 110,
          top: -90,
          right: -40,
          backgroundColor: theme.colors.accent,
          opacity: 0.9,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: 160,
          height: 160,
          borderRadius: 80,
          bottom: -80,
          left: -30,
          backgroundColor: theme.colors.primaryPressed,
        }}
      />
      <Icon color={theme.colors.onPrimary} size={72} weight="duotone" />
    </View>
  );
}

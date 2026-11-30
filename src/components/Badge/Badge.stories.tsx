import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Bell, CheckCircle, Sparkle, Warning } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Badge, type BadgeAppearance, type BadgeTone } from './Badge';

const tones: BadgeTone[] = ['neutral', 'primary', 'success', 'warning', 'danger'];
const toneLabel: Record<BadgeTone, string> = {
  neutral: 'Draft',
  primary: 'New',
  success: 'Paid',
  warning: 'Pending',
  danger: 'Overdue',
};

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: {
    children: 'New',
    tone: 'primary',
    appearance: 'tinted',
    size: 'md',
  },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
    appearance: { control: 'inline-radio', options: ['tinted', 'solid'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    icon: { control: false },
    style: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A small status or count label. Use `tinted` badges for statuses beside text, and `solid` counts for notifications, like iOS app-icon badges. Counts and dots carry a screen-reader label, since "99+" or a dot alone isn\'t meaningful.',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Try every prop from the Controls panel. */
export const Playground: Story = {};

/** Every tone, tinted and solid. */
export const Tones: Story = {
  render: (args) => (
    <View style={{ gap: 12 }}>
      {(['tinted', 'solid'] as BadgeAppearance[]).map((appearance) => (
        <Row key={appearance}>
          {tones.map((tone) => (
            <Badge key={tone} {...args} tone={tone} appearance={appearance}>
              {toneLabel[tone]}
            </Badge>
          ))}
        </Row>
      ))}
    </View>
  ),
};

/** Counts above `max` show as "max+"; screen readers hear the real number. */
export const Counts: Story = {
  args: { appearance: 'solid', tone: 'danger' },
  render: (args) => (
    <Row>
      <Badge {...args} count={1} />
      <Badge {...args} count={9} />
      <Badge {...args} count={42} />
      <Badge {...args} count={120} />
      <Badge {...args} count={1500} max={999} />
    </Row>
  ),
};

/** A dot for "unread" or "new", with a label for screen readers. */
export const Dots: Story = {
  render: (args) => (
    <Row>
      {tones.map((tone) => (
        <Badge key={tone} {...args} tone={tone} dot accessibilityLabel={`${toneLabel[tone]}`} />
      ))}
    </Row>
  ),
};

export const WithIcon: Story = {
  render: (args) => (
    <Row>
      <Badge {...args} tone="success" icon={<CheckCircle />}>
        Verified
      </Badge>
      <Badge {...args} tone="warning" icon={<Warning />}>
        Low stock
      </Badge>
      <Badge {...args} tone="primary" icon={<Sparkle />}>
        Pro
      </Badge>
    </Row>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <Badge {...args} size="sm">
        Small
      </Badge>
      <Badge {...args} size="md">
        Medium
      </Badge>
      <Badge {...args} size="sm" appearance="solid" tone="danger" count={8} />
      <Badge {...args} size="md" appearance="solid" tone="danger" count={8} />
    </Row>
  ),
};

/** Badges in a settings-style list and on an icon. */
export const InContext: Story = {
  render: () => <InContextExample />,
};

/** Every tone in both appearances and sizes, in the current theme. */
export const AllVariants: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      {(['tinted', 'solid'] as BadgeAppearance[]).map((appearance) =>
        (['sm', 'md'] as const).map((size) => (
          <Row key={`${appearance}-${size}`}>
            {tones.map((tone) => (
              <Badge key={tone} tone={tone} appearance={appearance} size={size}>
                {toneLabel[tone]}
              </Badge>
            ))}
            <Badge tone="danger" appearance={appearance} size={size} count={120} />
            <Badge tone="danger" size={size} dot />
          </Row>
        )),
      )}
    </View>
  ),
};

function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

function InContextExample() {
  const theme = useTheme();
  const rowStyle = [
    styles.listRow,
    { borderColor: theme.colors.border, paddingVertical: theme.spacing.md },
  ];
  const label = {
    color: theme.colors.text,
    fontFamily: theme.typography.families.body,
    fontSize: theme.typography.sizes.md,
  };
  return (
    <View style={{ gap: theme.spacing.xl, maxWidth: 360 }}>
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.md,
          paddingHorizontal: theme.spacing.lg,
        }}
      >
        <View style={rowStyle}>
          <Text style={label}>Inbox</Text>
          <Badge appearance="solid" tone="danger" count={12} />
        </View>
        <View style={rowStyle}>
          <Text style={label}>Invoice #1042</Text>
          <Badge tone="success">Paid</Badge>
        </View>
        <View style={[rowStyle, { borderBottomWidth: 0 }]}>
          <Text style={label}>Invoice #1043</Text>
          <Badge tone="warning">Pending</Badge>
        </View>
      </View>
      <View style={styles.iconWrap}>
        <Bell size={32} color={theme.colors.text} />
        <Badge
          appearance="solid"
          tone="danger"
          size="sm"
          count={3}
          style={styles.iconBadge}
          accessibilityLabel="3 unread alerts"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    alignSelf: 'flex-start',
    padding: 4,
  },
  iconBadge: {
    position: 'absolute',
    top: -2,
    right: -6,
  },
});

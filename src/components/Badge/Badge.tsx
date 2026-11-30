import { cloneElement, isValidElement, type ReactElement } from 'react';
import { Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type Theme } from '../../theme';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
export type BadgeAppearance = 'solid' | 'tinted';
export type BadgeSize = 'sm' | 'md';

/** Props an icon element may receive. Phosphor icons accept all three. */
export interface BadgeIconProps {
  color?: string;
  size?: number;
  weight?: string;
}

export interface BadgeProps {
  /** Text label, e.g. "New" or "Beta". Ignored when `count` or `dot` is set. */
  children?: string;
  /**
   * Shows a number instead of a label, like an app-icon badge.
   * Counts above `max` show as "99+". A count of 0 renders nothing unless `showZero` is set.
   */
  count?: number;
  /** Highest count shown before it becomes "max+". @default 99 */
  max?: number;
  /** Render the badge when `count` is 0. @default false */
  showZero?: boolean;
  /** Shows a small dot with no text, e.g. for "unread". */
  dot?: boolean;
  /**
   * Meaning of the badge.
   * @default 'primary'
   */
  tone?: BadgeTone;
  /**
   * `tinted` is a soft fill with coloured text (iOS style); `solid` is a full fill.
   * @default 'tinted'
   */
  appearance?: BadgeAppearance;
  /** @default 'md' */
  size?: BadgeSize;
  /** Icon before the label, e.g. `<CheckCircle />`. Colour and size are set to match. */
  icon?: ReactElement<BadgeIconProps>;
  /**
   * What screen readers announce. Defaults to the label; for counts, "120 notifications";
   * for dots, "New". Set it whenever the badge's meaning isn't clear on its own.
   */
  accessibilityLabel?: string;
  /** Used to find the badge in tests. */
  testID?: string;
  /** Extra styles for the badge (margins, positioning). */
  style?: StyleProp<ViewStyle>;
}

function getColors(theme: Theme, tone: BadgeTone, appearance: BadgeAppearance) {
  const c = theme.colors;
  const map = {
    neutral: { solid: [c.neutral, c.onNeutral], tinted: [c.neutralTint, c.onNeutralTint] },
    primary: { solid: [c.primary, c.onPrimary], tinted: [c.primaryTint, c.onPrimaryTint] },
    success: { solid: [c.success, c.onSuccess], tinted: [c.successTint, c.onSuccessTint] },
    warning: { solid: [c.warning, c.onWarning], tinted: [c.warningTint, c.onWarningTint] },
    danger: { solid: [c.danger, c.onDanger], tinted: [c.dangerTint, c.onDangerTint] },
  } as const;
  const [background, foreground] = map[tone][appearance];
  return { background, foreground, dotColor: map[tone].solid[0] };
}

/** Formats a count for display: 7 -> "7", 120 with max 99 -> "99+". */
export function formatCount(count: number, max: number): string {
  return count > max ? `${max}+` : String(count);
}

/**
 * A small status or count label. Use `tinted` for statuses next to text and
 * `solid` counts for notifications, like iOS app-icon badges.
 */
export function Badge({
  children,
  count,
  max = 99,
  showZero = false,
  dot = false,
  tone = 'primary',
  appearance = 'tinted',
  size = 'md',
  icon,
  accessibilityLabel,
  testID,
  style,
}: BadgeProps) {
  const theme = useTheme();
  const { background, foreground, dotColor } = getColors(theme, tone, appearance);
  const isCount = typeof count === 'number' && !dot;

  if (isCount && count <= 0 && !showZero) return null;

  // When the visible text isn't the whole story (counts, dots), give screen readers a label.
  // On web that needs a role: `img` is the valid ARIA role for a labelled, non-interactive element.
  const labelledRole = Platform.OS === 'web' ? ('image' as const) : ('text' as const);

  if (dot) {
    const dotSize = size === 'sm' ? 8 : 10;
    return (
      <View
        testID={testID}
        accessible
        accessibilityRole={labelledRole}
        accessibilityLabel={accessibilityLabel ?? 'New'}
        style={[
          { width: dotSize, height: dotSize, borderRadius: dotSize / 2, backgroundColor: dotColor },
          style,
        ]}
      />
    );
  }

  const height = size === 'sm' ? 18 : 22;
  const fontSize = size === 'sm' ? theme.typography.sizes.xxs : theme.typography.sizes.xs;
  const text = isCount ? formatCount(count, max) : (children ?? '');
  const countLabel = isCount ? `${count} ${count === 1 ? 'notification' : 'notifications'}` : '';
  const label = accessibilityLabel ?? (isCount ? countLabel : undefined);

  return (
    <View
      testID={testID}
      accessible={label !== undefined}
      accessibilityRole={label !== undefined ? labelledRole : undefined}
      accessibilityLabel={label}
      style={[
        styles.badge,
        {
          height,
          minWidth: height,
          paddingHorizontal: isCount ? theme.spacing.xs + theme.spacing.xxs : theme.spacing.sm,
          borderRadius: theme.radii.pill,
          backgroundColor: background,
          gap: theme.spacing.xs,
        },
        style,
      ]}
    >
      {icon &&
        isValidElement<BadgeIconProps>(icon) &&
        cloneElement(icon, {
          color: icon.props.color ?? foreground,
          size: icon.props.size ?? fontSize + 1,
          weight: icon.props.weight ?? 'bold',
        })}
      <Text
        numberOfLines={1}
        style={{
          color: foreground,
          fontFamily: theme.typography.families.body,
          fontSize,
          fontWeight: theme.typography.weights.semibold,
          // Tabular figures keep counts from jumping as they change.
          fontVariant: isCount ? ['tabular-nums'] : undefined,
        }}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

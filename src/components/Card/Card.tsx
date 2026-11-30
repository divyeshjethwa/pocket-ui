import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { usePressFeedback } from '../../hooks/usePressFeedback';
import { useTheme, type Theme } from '../../theme';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps {
  /** Heading at the top of the card. */
  title?: string;
  /** Secondary line under the title. */
  subtitle?: string;
  /** Edge-to-edge content above the title, such as an image. */
  media?: ReactNode;
  /** Main content. */
  children?: ReactNode;
  /**
   * Content pinned to the bottom, such as Buttons. When the card is pressable the
   * footer stays outside the pressable area, so its buttons work on their own.
   */
  footer?: ReactNode;
  /**
   * - `elevated`: soft shadow in light mode, a subtle border in dark (shadows don't read on dark).
   * - `outlined`: border, no shadow.
   * - `filled`: tinted fill, no border or shadow.
   * @default 'elevated'
   */
  variant?: CardVariant;
  /** Makes the card's content pressable, with the same spring and haptic as Button. */
  onPress?: (event: GestureResponderEvent) => void;
  /**
   * Overrides the accessible name when pressable. By default it's all of the card's
   * visible text, so voice-control users can say what they see (WCAG 2.5.3).
   */
  accessibilityLabel?: string;
  /** Describes what happens on press, e.g. "Opens the order details". */
  accessibilityHint?: string;
  /** Light haptic tap on press (native only). @default true */
  haptics?: boolean;
  /** Used to find the card in tests. */
  testID?: string;
  /** Extra styles for the card (margins, width). */
  style?: StyleProp<ViewStyle>;
}

function getVariantStyle(theme: Theme, variant: CardVariant): ViewStyle {
  const { colors, scheme, shadows } = theme;
  switch (variant) {
    case 'outlined':
      return { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border };
    case 'filled':
      return { backgroundColor: colors.fieldFill };
    case 'elevated':
    default:
      return scheme === 'dark'
        ? { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }
        : { backgroundColor: colors.surface, boxShadow: shadows.card };
  }
}

/**
 * A container for related content: optional media, a title and subtitle, a body
 * and a footer. Give it `onPress` to make it pressable like an iOS list card.
 */
export function Card({
  title,
  subtitle,
  media,
  children,
  footer,
  variant = 'elevated',
  onPress,
  accessibilityLabel,
  accessibilityHint,
  haptics = true,
  testID,
  style,
}: CardProps) {
  const theme = useTheme();
  const pressable = Boolean(onPress);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const { animatedStyle, onPressIn, onPressOut } = usePressFeedback({
    pressedOpacity: 0.92,
    pressScale: 0.98,
    haptics,
  });

  const padding = theme.spacing.lg;

  const header = (title || subtitle) && (
    <View style={{ gap: theme.spacing.xxs }}>
      {title && (
        <Text
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.families.heading,
            fontSize: theme.typography.sizes.lg,
            fontWeight: theme.typography.weights.semibold,
          }}
        >
          {title}
        </Text>
      )}
      {subtitle && (
        <Text
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.typography.families.body,
            fontSize: theme.typography.sizes.sm,
          }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );

  const body = (
    <>
      {media && <View style={styles.media}>{media}</View>}
      {(header || children) && (
        <View style={{ padding, gap: theme.spacing.md }}>
          {header}
          {children}
        </View>
      )}
    </>
  );

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.card,
        { borderRadius: theme.radii.lg },
        getVariantStyle(theme, variant),
        pressable && animatedStyle,
        // Keyboard focus ring around the whole card (web).
        Platform.OS === 'web' &&
          pressable &&
          focusVisible && {
            outlineStyle: 'solid',
            outlineWidth: 2,
            outlineOffset: 3,
            outlineColor: theme.colors.focusRing,
          },
        style,
      ]}
    >
      {pressable ? (
        <Pressable
          onPress={onPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onFocus={onFocus}
          onBlur={onBlur}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          style={Platform.OS === 'web' && styles.noOutline}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      {footer && (
        <View
          style={[
            styles.footer,
            {
              paddingHorizontal: padding,
              paddingBottom: padding,
              paddingTop: header || children ? 0 : padding,
              gap: theme.spacing.sm,
            },
          ]}
        >
          {footer}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  media: {
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});

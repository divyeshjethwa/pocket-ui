import { Check, Minus } from 'phosphor-react-native';
import { useCallback, useEffect } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { lightImpact } from '../../platform/haptics';
import { useTheme } from '../../theme';

export type CheckedState = boolean | 'indeterminate';

const BOX = 22;

export interface CheckboxProps {
  /**
   * `true`, `false`, or `'indeterminate'` (a dash) for "some but not all",
   * e.g. a select-all box when only some rows are selected. Controlled.
   */
  checked: CheckedState;
  /** Called with the new value. From `'indeterminate'` the next value is `true`. */
  onCheckedChange?: (checked: boolean) => void;
  /** Text beside the box; tapping it toggles too. Also the accessible name. */
  label?: string;
  /** Smaller secondary text under the label. */
  description?: string;
  /** Dims the checkbox and ignores presses. */
  disabled?: boolean;
  /** Light haptic tap on toggle (native only). @default true */
  haptics?: boolean;
  /** Accessible name when there's no visible `label`, e.g. "Select Jane Appleseed". */
  accessibilityLabel?: string;
  /** Used to find the checkbox in tests. */
  testID?: string;
  /** Extra styles for the outer container. */
  style?: StyleProp<ViewStyle>;
}

/**
 * A checkbox with a spring "pop" when checked, an indeterminate state, and
 * keyboard support on web (Space toggles, focus ring only for keyboard users).
 */
export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  haptics = true,
  accessibilityLabel,
  testID,
  style,
}: CheckboxProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const on = checked !== false;

  const scale = useSharedValue(1);
  useEffect(() => {
    if (on && !reduceMotion) {
      scale.set(
        withSequence(
          withTiming(0.82, { duration: 70 }),
          withSpring(1, { damping: 12, stiffness: 320 }),
        ),
      );
    }
  }, [on, reduceMotion, scale]);
  const markStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const toggle = useCallback(() => {
    if (disabled) return;
    if (haptics && Platform.OS !== 'web') lightImpact();
    onCheckedChange?.(checked === 'indeterminate' ? true : !checked);
  }, [checked, disabled, haptics, onCheckedChange]);

  // Web: Enter already presses via react-native-web; checkboxes toggle with Space.
  const handleKeyDown = useCallback(
    (event: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
      if (event.nativeEvent.key === ' ') {
        event.preventDefault?.();
        toggle();
      }
    },
    [toggle],
  );

  const box = (
    <Animated.View
      style={[
        styles.box,
        {
          borderRadius: theme.radii.sm,
          borderColor: on ? theme.colors.primary : theme.colors.textMuted,
          backgroundColor: on ? theme.colors.primary : 'transparent',
        },
        markStyle,
      ]}
    >
      {checked === 'indeterminate' ? (
        <Minus size={14} weight="bold" color={theme.colors.onPrimary} />
      ) : checked ? (
        <Check size={14} weight="bold" color={theme.colors.onPrimary} />
      ) : null}
    </Animated.View>
  );

  return (
    <Pressable
      testID={testID}
      onPress={toggle}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={Platform.OS === 'web' ? handleKeyDown : undefined}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label ?? accessibilityLabel}
      accessibilityHint={description}
      accessibilityState={{ checked: checked === 'indeterminate' ? 'mixed' : checked, disabled }}
      // react-native-web doesn't derive aria-checked from accessibilityState.
      aria-checked={checked === 'indeterminate' ? 'mixed' : checked}
      // A 44pt touch area around the 22pt box, per the Apple HIG.
      hitSlop={label ? undefined : 11}
      style={[
        label
          ? [styles.row, { gap: theme.spacing.md, minHeight: theme.minTouchTarget }]
          : styles.bare,
        Platform.OS === 'web' &&
          (focusVisible
            ? {
                outlineStyle: 'solid',
                outlineWidth: 2,
                outlineOffset: 3,
                outlineColor: theme.colors.focusRing,
              }
            : styles.noOutline),
        disabled && { opacity: theme.disabledOpacity },
        style,
      ]}
    >
      {box}
      {label && (
        <View style={styles.text}>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.families.body,
              fontSize: theme.typography.sizes.md,
            }}
          >
            {label}
          </Text>
          {description && (
            <Text
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.typography.families.body,
                fontSize: theme.typography.sizes.xs,
                marginTop: theme.spacing.xxs,
              }}
            >
              {description}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bare: {
    alignSelf: 'flex-start',
    borderRadius: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    borderRadius: 8,
  },
  text: {
    flex: 1,
  },
  box: {
    width: BOX,
    height: BOX,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});

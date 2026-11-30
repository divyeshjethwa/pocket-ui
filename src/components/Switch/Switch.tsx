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
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { lightImpact } from '../../platform/haptics';
import { useTheme } from '../../theme';

/** iOS UISwitch proportions (pt). */
const TRACK_WIDTH = 51;
const TRACK_HEIGHT = 31;
const THUMB_SIZE = 27;
const THUMB_INSET = (TRACK_HEIGHT - THUMB_SIZE) / 2;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - THUMB_INSET * 2;

export interface SwitchProps {
  /** Whether the switch is on. The switch is controlled: update this in `onValueChange`. */
  value: boolean;
  /** Called with the new value when the user toggles the switch. */
  onValueChange?: (value: boolean) => void;
  /**
   * Text beside the switch. Turns it into an iOS Settings-style row where
   * tapping anywhere on the row toggles it. Also used as the accessible name.
   */
  label?: string;
  /** Smaller secondary text under the label. */
  description?: string;
  /** Dims the switch and ignores presses. */
  disabled?: boolean;
  /**
   * Shows "I" / "O" marks on the track, like iOS's On/Off Labels accessibility
   * setting, so the state doesn't rely on colour alone.
   * @default false
   */
  stateLabels?: boolean;
  /** Plays a light haptic tap on toggle (iOS and Android; ignored on web). @default true */
  haptics?: boolean;
  /** Accessible name when there's no visible `label`. */
  accessibilityLabel?: string;
  /** Used to find the switch in tests. */
  testID?: string;
  /** Extra styles for the outer container. */
  style?: StyleProp<ViewStyle>;
}

/**
 * An iOS-style on/off switch. The thumb springs across the track, plays a light
 * haptic tap, and fades instead of sliding when Reduce Motion is on.
 */
export function Switch({
  value,
  onValueChange,
  label,
  description,
  disabled = false,
  stateLabels = false,
  haptics = true,
  accessibilityLabel,
  testID,
  style,
}: SwitchProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const { focusVisible, onFocus, onBlur } = useFocusVisible();

  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    const target = value ? 1 : 0;
    progress.set(
      reduceMotion
        ? withTiming(target, { duration: 120 })
        : withSpring(target, { damping: 18, stiffness: 260, mass: 0.7 }),
    );
  }, [value, reduceMotion, progress]);

  const offColor = theme.colors.controlTrack;
  const onColor = theme.colors.primary;

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [offColor, onColor]),
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: reduceMotion
          ? progress.get() > 0.5
            ? THUMB_TRAVEL
            : 0
          : progress.get() * THUMB_TRAVEL,
      },
    ],
    opacity: reduceMotion ? 0.6 + Math.abs(progress.get() - 0.5) * 0.8 : 1,
  }));

  const toggle = useCallback(() => {
    if (disabled) return;
    if (haptics && Platform.OS !== 'web') lightImpact();
    onValueChange?.(!value);
  }, [disabled, haptics, onValueChange, value]);

  // Web: Enter already presses via react-native-web; add Space, as native checkboxes and switches do.
  const handleKeyDown = useCallback(
    (event: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
      if (event.nativeEvent.key === ' ') {
        event.preventDefault?.(); // don't scroll the page
        toggle();
      }
    },
    [toggle],
  );

  const markColor = value ? theme.colors.onPrimary : theme.colors.textMuted;

  const track = (
    <View>
      <Animated.View style={[styles.track, { borderRadius: theme.radii.pill }, trackStyle]}>
        {stateLabels && (
          <View pointerEvents="none" style={styles.marks} aria-hidden>
            <View style={[styles.onMark, { backgroundColor: markColor, opacity: value ? 1 : 0 }]} />
            <View style={[styles.offMark, { borderColor: markColor, opacity: value ? 0 : 1 }]} />
          </View>
        )}
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: theme.colors.controlThumb,
              boxShadow: theme.shadows.thumb,
            },
            thumbStyle,
          ]}
        />
      </Animated.View>
    </View>
  );

  return (
    <Pressable
      testID={testID}
      onPress={toggle}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={Platform.OS === 'web' ? handleKeyDown : undefined}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label ?? accessibilityLabel}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled }}
      // react-native-web doesn't derive aria-checked from accessibilityState for switches.
      aria-checked={value}
      // Hit area of at least 44pt, per the Apple HIG.
      hitSlop={label ? undefined : { top: 7, bottom: 7, left: 4, right: 4 }}
      style={[
        label
          ? [styles.row, { minHeight: theme.minTouchTarget, gap: theme.spacing.md }]
          : styles.bare,
        // Keyboard focus ring (web): the browser outline, shown only for keyboard focus.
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
      {track}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bare: {
    alignSelf: 'flex-start',
    borderRadius: 999,
  },
  noOutline: {
    // An explicit solid, zero-width outline replaces the browser's default `auto` ring.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  row: {
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  text: {
    flex: 1,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: THUMB_INSET,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
  },
  marks: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
  },
  onMark: {
    width: 1.5,
    height: 10,
    borderRadius: 1,
  },
  offMark: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 1.5,
  },
});

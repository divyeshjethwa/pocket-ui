import { useEffect } from 'react';
import {
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme, type Theme } from '../../theme';

export interface SkeletonProps {
  /** Width in pt or a percentage. @default '100%' */
  width?: DimensionValue;
  /** Height in pt. @default 16 */
  height?: number;
  /** Corner radius: a theme radius name or a number. Ignored for `circle`. @default 'sm' */
  radius?: keyof Theme['radii'] | number;
  /** Draws a circle of `height` × `height`, e.g. for an avatar. */
  circle?: boolean;
  /** Used to find the skeleton in tests. */
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/** Shared pulse so every skeleton on screen breathes in sync. */
function usePulse() {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) {
      opacity.set(1);
      return;
    }
    opacity.set(withRepeat(withTiming(0.45, { duration: 900 }), -1, true));
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);
  return useAnimatedStyle(() => ({ opacity: opacity.get() }));
}

/**
 * A loading placeholder in the shape of the content to come. Pulses gently
 * (still under Reduce Motion) and is hidden from screen readers: the component
 * showing it should announce that it's loading (e.g. `aria-busy`).
 */
export function Skeleton({
  width = '100%',
  height = 16,
  radius = 'sm',
  circle = false,
  testID,
  style,
}: SkeletonProps) {
  const theme = useTheme();
  const pulse = usePulse();
  const borderRadius = circle
    ? height / 2
    : typeof radius === 'number'
      ? radius
      : theme.radii[radius];

  return (
    <Animated.View
      testID={testID}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width: circle ? height : width,
          height,
          borderRadius,
          backgroundColor: theme.colors.fieldFill,
        },
        pulse,
        style,
      ]}
    />
  );
}

export interface SkeletonTextProps {
  /** Number of lines. @default 3 */
  lines?: number;
  /** Width of the last line, so the block looks like a paragraph. @default '60%' */
  lastLineWidth?: DimensionValue;
  /** Line height in pt. @default 14 */
  lineHeight?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/** Several skeleton lines shaped like a paragraph. */
export function SkeletonText({
  lines = 3,
  lastLineWidth = '60%',
  lineHeight = 14,
  testID,
  style,
}: SkeletonTextProps) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.text, { gap: theme.spacing.sm }, style]}
    >
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          height={lineHeight}
          width={i === lines - 1 && lines > 1 ? lastLineWidth : '100%'}
          radius="sm"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    alignSelf: 'stretch',
  },
});

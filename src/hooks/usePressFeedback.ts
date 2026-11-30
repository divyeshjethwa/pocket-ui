import { useCallback } from 'react';
import { Platform } from 'react-native';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { lightImpact } from '../platform/haptics';
import { useTheme } from '../theme';

export interface PressFeedbackOptions {
  /** Opacity while pressed (iOS dims plain controls more than filled ones). @default 0.85 */
  pressedOpacity?: number;
  /** Light haptic tap on press-in (native only). @default true */
  haptics?: boolean;
  /** Scale the control down while pressed. @default true */
  scale?: boolean;
  /** Scale while pressed; large surfaces such as cards look better closer to 1. @default theme.motion.pressScale (0.97) */
  pressScale?: number;
}

/**
 * iOS-style press feedback shared by every pressable PocketUI component:
 * a spring scale and dim on press, a light haptic tap, and a short fade instead
 * of motion when the user has Reduce Motion turned on.
 *
 * Spread `onPressIn` / `onPressOut` onto a Pressable and put `animatedStyle`
 * on the Animated.View that wraps it.
 */
export function usePressFeedback({
  pressedOpacity = 0.85,
  haptics = true,
  scale = true,
  pressScale: pressScaleOption,
}: PressFeedbackOptions = {}) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const { pressSpring } = theme.motion;
  const pressScale = pressScaleOption ?? theme.motion.pressScale;

  const animatedStyle = useAnimatedStyle(() => {
    const progress = pressed.get();
    const scaleValue = scale && !reduceMotion ? 1 - progress * (1 - pressScale) : 1;
    return {
      opacity: 1 - progress * (1 - pressedOpacity),
      transform: [{ scale: scaleValue }],
    };
  });

  const onPressIn = useCallback(() => {
    pressed.set(reduceMotion ? withTiming(1, { duration: 80 }) : withSpring(1, pressSpring));
    if (haptics && Platform.OS !== 'web') lightImpact();
  }, [haptics, pressed, reduceMotion, pressSpring]);

  const onPressOut = useCallback(() => {
    pressed.set(reduceMotion ? withTiming(0, { duration: 120 }) : withSpring(0, pressSpring));
  }, [pressed, reduceMotion, pressSpring]);

  return { animatedStyle, onPressIn, onPressOut };
}

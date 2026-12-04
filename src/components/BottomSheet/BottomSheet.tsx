import { X } from 'phosphor-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { webAria } from '../../platform/aria';
import { lightImpact } from '../../platform/haptics';
import { webStyle } from '../../platform/webStyle';
import { useTheme } from '../../theme';

/**
 * A height the sheet can rest at, like iOS sheet detents.
 * - `content`: just tall enough for its content (up to `large`)
 * - `medium`: about half the screen
 * - `large`: almost the full screen
 */
export type BottomSheetDetent = 'content' | 'medium' | 'large';

export interface BottomSheetProps {
  /** Whether the sheet is open. */
  visible: boolean;
  /**
   * Called when the person asks to close the sheet: swipe down, backdrop tap, the close
   * button, Escape (web), the Android back button or the VoiceOver escape gesture.
   * Set `visible` to false in response; the sheet animates out.
   */
  onClose: () => void;
  /** Shown in the header and used as the sheet's accessible name. */
  title?: string;
  /** Sheet content. Scrolls when it's taller than the sheet. */
  children: ReactNode;
  /** Pinned below the content, e.g. a primary action. Stays visible while content scrolls. */
  footer?: ReactNode;
  /** Heights the sheet can rest at. Drag the grabber (or tap it) to move between them. @default ['content'] */
  detents?: BottomSheetDetent[];
  /** Height the sheet opens at. @default the smallest of `detents` */
  initialDetent?: BottomSheetDetent;
  /**
   * Whether a swipe down, backdrop tap, Escape or back closes the sheet. Turn off for
   * steps that need an explicit choice; keep a way out in the content. @default true
   */
  dismissible?: boolean;
  /** Show a close (×) button in the header. @default true */
  showCloseButton?: boolean;
  /** On wide screens (600pt and up) show a centred dialog instead, as iPad and desktop apps do. @default true */
  adaptive?: boolean;
  /**
   * Extra space below the content for the home indicator, e.g. the bottom inset from
   * `react-native-safe-area-context`. @default 0
   */
  bottomInset?: number;
  /** Accessible name when there's no `title`. */
  accessibilityLabel?: string;
  /** Used to find the sheet in tests; the backdrop is `${testID}-backdrop`. */
  testID?: string;
}

const WIDE_BREAKPOINT = 600;
const DIALOG_MAX_WIDTH = 480;
const GRABBER_AREA = 20;
const SPRING = { damping: 28, stiffness: 320, mass: 0.9 };
const CLOSE_TIMING = { duration: 240, easing: Easing.out(Easing.cubic) };
const FADE_TIMING = { duration: 160 };

const detentNames: Record<BottomSheetDetent, string> = {
  content: 'Fit to content',
  medium: 'Half screen',
  large: 'Full screen',
};

/**
 * An iOS-style sheet that slides up from the bottom. It rests at one or more heights
 * (detents), follows the finger when dragged, and closes with a swipe down, a backdrop
 * tap, the close button, Escape or back. On wide screens it becomes a centred dialog.
 * Keyboard focus stays inside while it's open and returns to the trigger afterwards (web).
 * Under Reduce Motion it fades instead of sliding.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  footer,
  detents = ['content'],
  initialDetent,
  dismissible = true,
  showCloseButton = true,
  adaptive = true,
  bottomInset = 0,
  accessibilityLabel,
  testID,
}: BottomSheetProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const window = useWindowDimensions();
  const isDialog = adaptive && window.width >= WIDE_BREAKPOINT;

  // Stays mounted while the close animation plays. On each open, start at `initialDetent`.
  const [mounted, setMounted] = useState(visible);
  const [wasVisible, setWasVisible] = useState(visible);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setMounted(true);
      setChosenIndex(null);
    }
  }

  // Natural heights of the sheet's parts, for the `content` detent.
  const [parts, setParts] = useState({ top: 0, body: 0, footer: 0 });
  const [measured, setMeasured] = useState({ top: false, body: false });
  const ready = measured.top && measured.body;

  const largeHeight = Math.round(window.height * 0.92);
  const mediumHeight = Math.round(window.height * 0.5);
  const naturalHeight = Math.ceil(parts.top + parts.body + parts.footer + bottomInset);
  const contentHeight = Math.min(largeHeight, naturalHeight);
  const heightOf = (d: BottomSheetDetent) =>
    d === 'large' ? largeHeight : d === 'medium' ? mediumHeight : contentHeight;
  const heights = [
    ...new Set((detents.length ? detents : ['content' as const]).map(heightOf)),
  ].sort((a, b) => a - b);
  const maxHeight = heights[heights.length - 1]!;
  const minHeight = heights[0]!;
  const overflowing = naturalHeight > maxHeight + 1;
  const initialIndex = initialDetent ? Math.max(0, heights.indexOf(heightOf(initialDetent))) : 0;
  const detentIndex = Math.min(chosenIndex ?? initialIndex, heights.length - 1);
  const restingHeight = heights[detentIndex]!;

  // Visible height of the sheet (0 = closed). Between detents the sheet grows; below the
  // smallest it slides down instead, so content keeps its layout while closing.
  const shown = useSharedValue(0);
  // Fade and scale for the dialog and for Reduce Motion.
  const fade = useSharedValue(0);
  const fadeOnly = isDialog || reduceMotion;

  // The height the sheet is heading to, so a drag's spring (with its flick speed) isn't
  // restarted by the effect below.
  const heading = useRef(-1);
  const settle = (height: number, velocity = 0) => {
    heading.current = height;
    shown.set(
      reduceMotion ? withTiming(height, FADE_TIMING) : withSpring(height, { ...SPRING, velocity }),
    );
  };

  // Open once the content is measured, and follow the resting height when the content,
  // window or detent changes.
  const opening = visible && mounted && (ready || isDialog);
  useEffect(() => {
    if (!opening || heading.current === restingHeight) return;
    heading.current = restingHeight;
    if (fadeOnly) {
      shown.set(restingHeight);
      fade.set(withTiming(1, FADE_TIMING));
    } else {
      fade.set(1);
      shown.set(withSpring(restingHeight, SPRING));
    }
  }, [opening, fadeOnly, restingHeight, shown, fade]);

  // Close: animate out, then unmount.
  useEffect(() => {
    if (visible || !mounted) return;
    heading.current = -1;
    const unmount = () => {
      setMounted(false);
      setMeasured({ top: false, body: false });
    };
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(unmount);
    };
    if (fadeOnly) fade.set(withTiming(0, FADE_TIMING, done));
    else shown.set(withTiming(0, CLOSE_TIMING, done));
  }, [visible, mounted, fadeOnly, fade, shown]);

  const requestClose = () => {
    if (dismissible) onClose();
  };

  const moveTo = (index: number, velocity = 0) => {
    if (index !== detentIndex) lightImpact();
    setChosenIndex(index);
    // Same height as before (e.g. a flick that lands where it started): the effect won't
    // run, so settle here.
    settle(heights[index]!, velocity);
  };

  // Drag from the grabber and header, or from anywhere when the content doesn't scroll.
  const topHeight = parts.top;
  const drag = useRef({ x0: 0, y0: 0, start: 0, lastY: 0, lastT: 0, vy: 0 });
  type Touch = { nativeEvent: { pageX: number; pageY: number } };
  const dragHandlers = {
    onStartShouldSetResponderCapture: (e: Touch) => {
      drag.current.x0 = e.nativeEvent.pageX;
      drag.current.y0 = e.nativeEvent.pageY;
      return false;
    },
    onMoveShouldSetResponder: (e: Touch) => {
      const dy = e.nativeEvent.pageY - drag.current.y0;
      const dx = e.nativeEvent.pageX - drag.current.x0;
      if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(dx)) return false;
      const fromTop = drag.current.y0 - (window.height - shown.get());
      return !overflowing || fromTop < topHeight;
    },
    onResponderGrant: (e: Touch) => {
      const now = Date.now();
      drag.current = {
        ...drag.current,
        start: shown.get(),
        lastY: e.nativeEvent.pageY,
        lastT: now,
        vy: 0,
      };
      shown.set(shown.get());
    },
    onResponderMove: (e: Touch) => {
      const { pageY } = e.nativeEvent;
      const now = Date.now();
      const d = drag.current;
      if (now > d.lastT) d.vy = 0.8 * ((pageY - d.lastY) / (now - d.lastT)) + 0.2 * d.vy;
      d.lastY = pageY;
      d.lastT = now;
      let next = d.start - (pageY - d.y0);
      // Rubber-band past the tallest detent.
      if (next > maxHeight) next = maxHeight + (next - maxHeight) * 0.25;
      shown.set(Math.max(0, next));
    },
    onResponderRelease: () => {
      // Where the sheet would come to rest, given the flick's speed (px/ms, down is positive).
      const { vy } = drag.current;
      const projected = shown.get() - vy * 180;
      const candidates = dismissible ? [0, ...heights] : heights;
      const target = candidates.reduce((best, h) =>
        Math.abs(h - projected) < Math.abs(best - projected) ? h : best,
      );
      if (target === 0) onClose();
      else moveTo(heights.indexOf(target), -vy * 1000);
    },
    onResponderTerminationRequest: () => false,
    onResponderTerminate: () => settle(restingHeight),
  };

  // Tapping the grabber moves to the next detent, like iOS.
  const cycleDetent = () => moveTo((detentIndex + 1) % heights.length);

  const sheetStyle = useAnimatedStyle(() => {
    if (fadeOnly) return { opacity: fade.get() };
    const h = shown.get();
    return {
      opacity: 1,
      height: Math.max(h, minHeight),
      transform: [{ translateY: Math.max(0, minHeight - h) }],
    };
  });
  const dialogStyle = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ scale: reduceMotion ? 1 : 0.96 + fade.get() * 0.04 }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: fadeOnly ? fade.get() : Math.min(1, shown.get() / Math.max(1, minHeight)),
  }));

  const onTopLayout = (e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    setParts((p) => (p.top === height ? p : { ...p, top: height }));
    setMeasured((m) => (m.top ? m : { ...m, top: true }));
  };
  const onFooterLayout = (e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    setParts((p) => (p.footer === height ? p : { ...p, footer: height }));
  };
  const onBodySize = (_: number, height: number) => {
    setParts((p) => (p.body === height ? p : { ...p, body: height }));
    setMeasured((m) => (m.body ? m : { ...m, body: true }));
  };

  const name = title ?? accessibilityLabel;
  const resizable = !isDialog && heights.length > 1;
  const header = (
    <View onLayout={onTopLayout}>
      {/* Shown only when the sheet can move, like iOS. */}
      {!isDialog && (resizable || dismissible) && (
        <Grabber
          resizable={resizable}
          value={
            detentNames[
              restingHeight === largeHeight
                ? 'large'
                : restingHeight === mediumHeight
                  ? 'medium'
                  : 'content'
            ]
          }
          onPress={cycleDetent}
        />
      )}
      {(title || showCloseButton) && (
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: theme.spacing.lg,
              paddingTop: isDialog ? theme.spacing.lg : theme.spacing.xs,
              paddingBottom: theme.spacing.sm,
            },
          ]}
        >
          {showCloseButton && <View style={styles.headerSide} />}
          <Text
            role="heading"
            // A section heading inside the page, not the page title (h1).
            {...webAria({ 'aria-level': 2 })}
            numberOfLines={1}
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontFamily: theme.typography.families.body,
                fontSize: theme.typography.sizes.md,
                fontWeight: theme.typography.weights.semibold,
              },
            ]}
          >
            {title}
          </Text>
          {showCloseButton && (
            <View style={styles.headerSide}>
              <CloseButton onPress={() => onClose()} />
            </View>
          )}
        </View>
      )}
    </View>
  );

  const body = (
    <ScrollView
      style={styles.body}
      contentContainerStyle={{
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.lg,
      }}
      onContentSizeChange={onBodySize}
      scrollEnabled={isDialog || overflowing}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );

  const footerView = footer ? (
    <View
      onLayout={onFooterLayout}
      style={[
        styles.footer,
        {
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.spacing.lg,
          borderTopColor: theme.colors.border,
        },
      ]}
    >
      {footer}
    </View>
  ) : null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={requestClose}
      // react-native-web renders the modal as role="dialog"; give it a name.
      {...webAria({ 'aria-label': name })}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }, scrimStyle]}
      />
      {/* Outside-tap catcher. Not focusable: Escape and the close button serve keyboard users. */}
      <Pressable
        testID={testID ? `${testID}-backdrop` : undefined}
        style={StyleSheet.absoluteFill}
        onPress={requestClose}
        accessible={false}
        focusable={false}
        aria-hidden
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={isDialog ? styles.centre : styles.bottom}
        pointerEvents="box-none"
      >
        {isDialog ? (
          <Animated.View
            testID={testID}
            accessibilityViewIsModal
            onAccessibilityEscape={requestClose}
            style={[
              styles.dialog,
              {
                width: Math.min(DIALOG_MAX_WIDTH, window.width - theme.spacing.lg * 2),
                maxHeight: Math.round(window.height * 0.85),
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                boxShadow: theme.shadows.popover,
              },
              dialogStyle,
            ]}
          >
            {header}
            {body}
            {footerView}
          </Animated.View>
        ) : (
          <Animated.View
            testID={testID}
            accessibilityViewIsModal
            onAccessibilityEscape={requestClose}
            {...dragHandlers}
            style={[
              styles.sheet,
              {
                borderTopLeftRadius: theme.radii.lg,
                borderTopRightRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                boxShadow: theme.shadows.popover,
                paddingBottom: bottomInset,
              },
              // Hidden until measured, so it never jumps on the first frame.
              !ready && styles.hidden,
              sheetStyle,
            ]}
          >
            {header}
            {body}
            {footerView}
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Grabber({
  resizable,
  value,
  onPress,
}: {
  resizable: boolean;
  value: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const bar = (
    <View
      style={[
        styles.grabberBar,
        { backgroundColor: theme.colors.textMuted, opacity: focusVisible ? 1 : 0.4 },
      ]}
    />
  );
  if (!resizable) {
    return (
      <View style={styles.grabber} aria-hidden>
        {bar}
      </View>
    );
  }
  return (
    <Pressable
      role="button"
      accessibilityLabel="Resize sheet"
      accessibilityValue={{ text: value }}
      accessibilityHint="Moves the sheet to its next size"
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      style={[
        styles.grabber,
        webStyle({ cursor: 'pointer' }),
        focusVisible && {
          outlineStyle: 'solid',
          outlineWidth: 2,
          outlineColor: theme.colors.focusRing,
          borderRadius: theme.radii.sm,
        },
      ]}
    >
      {bar}
    </Pressable>
  );
}

function CloseButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  return (
    <Pressable
      role="button"
      accessibilityLabel="Close"
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={7}
      style={({ pressed }) => [
        styles.close,
        { backgroundColor: theme.colors.fieldFill, opacity: pressed ? 0.6 : 1 },
        focusVisible && {
          outlineStyle: 'solid',
          outlineWidth: 2,
          outlineColor: theme.colors.focusRing,
        },
      ]}
    >
      <X size={16} weight="bold" color={theme.colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bottom: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  dialog: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  hidden: {
    opacity: 0,
  },
  grabber: {
    height: GRABBER_AREA,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  grabberBar: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  headerSide: {
    width: 44,
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  body: {
    flexShrink: 1,
    flexGrow: 1,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

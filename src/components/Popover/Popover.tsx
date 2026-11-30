import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type ViewInstance,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { webAria } from '../../platform/aria';
import { useTheme } from '../../theme';

export type PopoverPlacement = 'bottom-start' | 'bottom-end';

export interface PopoverProps {
  /** Whether the popover is open. */
  visible: boolean;
  /** Called on an outside tap, Escape (web) or the Android back button. */
  onClose: () => void;
  /** The element the popover is anchored to (usually its trigger). */
  anchorRef: RefObject<ViewInstance | null>;
  /** Which edge of the anchor to align with. Flips above the anchor when there's no room below. @default 'bottom-start' */
  placement?: PopoverPlacement;
  /** Make the popover at least as wide as its anchor (e.g. for Select). @default false */
  matchAnchorWidth?: boolean;
  /** @default 200 */
  minWidth?: number;
  /** Content taller than this scrolls. @default 360 */
  maxHeight?: number;
  /** Popover content, e.g. a menu. */
  children: ReactNode;
  /** Name of the popover, announced when it opens (it's a dialog on web). */
  accessibilityLabel?: string;
  /** Used to find the popover in tests. */
  testID?: string;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GAP = 6;
const EDGE = 8;

/**
 * An anchored floating panel, the base of Menu and Select. Opens below its anchor
 * (or above when there's no room), stays on screen, and closes on an outside tap
 * or Escape. Scales in with a spring; fades only when Reduce Motion is on.
 */
export function Popover({
  visible,
  onClose,
  anchorRef,
  placement = 'bottom-start',
  matchAnchorWidth = false,
  minWidth = 200,
  maxHeight = 360,
  children,
  accessibilityLabel,
  testID,
}: PopoverProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const window = useWindowDimensions();
  const [anchor, setAnchor] = useState<Rect | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      progress.set(0);
      return;
    }
    const node = anchorRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));
    } else {
      setAnchor({ x: 0, y: 0, width: 0, height: 0 });
    }
    progress.set(
      reduceMotion
        ? withTiming(1, { duration: 120 })
        : withSpring(1, { damping: 22, stiffness: 380, mass: 0.6 }),
    );
  }, [visible, anchorRef, progress, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: reduceMotion ? 1 : 0.94 + progress.get() * 0.06 }],
  }));

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (!size || size.width !== width || size.height !== height) setSize({ width, height });
  };

  let top = 0;
  let left = 0;
  if (anchor) {
    const width = size?.width ?? Math.max(minWidth, matchAnchorWidth ? anchor.width : 0);
    const height = size?.height ?? 0;
    const below = anchor.y + anchor.height + GAP;
    const fitsBelow = below + height <= window.height - EDGE;
    top = fitsBelow || anchor.y - GAP - height < EDGE ? below : anchor.y - GAP - height;
    left = placement === 'bottom-end' ? anchor.x + anchor.width - width : anchor.x;
    left = Math.max(EDGE, Math.min(left, window.width - width - EDGE));
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      // react-native-web renders the modal as role="dialog"; give it a name.
      {...webAria({ 'aria-label': accessibilityLabel })}
    >
      {/* Outside-tap catcher. Not focusable: Escape and the trigger close it for keyboard users. */}
      <Pressable
        testID={testID ? `${testID}-backdrop` : undefined}
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessible={false}
        focusable={false}
        aria-hidden
      />
      <Animated.View
        testID={testID}
        onLayout={onLayout}
        style={[
          styles.panel,
          {
            top,
            left,
            minWidth: Math.max(minWidth, matchAnchorWidth && anchor ? anchor.width : 0),
            maxHeight,
            maxWidth: window.width - EDGE * 2,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            boxShadow: theme.shadows.popover,
          },
          // Hidden until measured, so it never flashes in the wrong place.
          !anchor && styles.hidden,
          animatedStyle,
        ]}
      >
        <View style={styles.clip}>{children}</View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    borderWidth: StyleSheet.hairlineWidth,
    transformOrigin: 'top',
  },
  clip: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  hidden: {
    opacity: 0,
  },
});

import { Platform, type ViewStyle } from 'react-native';

/**
 * CSS values react-native-web supports but React Native's style types don't
 * (e.g. `position: 'sticky'`, `overflow: 'auto'`). Applied on web only; on
 * native this returns `undefined`, so callers can provide a native fallback.
 */
export interface WebOnlyStyle {
  position?: 'sticky';
  overflow?: 'auto';
  overflowX?: 'auto' | 'hidden';
  overflowY?: 'auto' | 'hidden';
  cursor?: 'pointer' | 'col-resize' | 'default';
  userSelect?: 'none';
  top?: number;
  left?: number;
  zIndex?: number;
}

export function webStyle(style: WebOnlyStyle): ViewStyle | undefined {
  return Platform.OS === 'web' ? (style as unknown as ViewStyle) : undefined;
}

/** Hides content visually while keeping it available to screen readers. */
export const visuallyHidden: ViewStyle = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  borderWidth: 0,
};

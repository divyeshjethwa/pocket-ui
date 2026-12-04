import {
  disabledOpacity,
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  minTouchTarget,
  motion,
  palette,
  shadows,
  radii,
  spacing,
} from './tokens';

export type ColorScheme = 'light' | 'dark';

/** Semantic colour roles. Components read these, not raw palette values. */
export interface ThemeColors {
  background: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  /** Low-emphasis fill tinted with the primary colour (iOS "tinted" button). */
  primaryTint: string;
  /** Text and icons on `primaryTint` or on a plain background (ghost). */
  onPrimaryTint: string;
  danger: string;
  onDanger: string;
  /** Soft danger fill and the text on it. */
  dangerTint: string;
  onDangerTint: string;
  success: string;
  onSuccess: string;
  successTint: string;
  onSuccessTint: string;
  warning: string;
  onWarning: string;
  warningTint: string;
  onWarningTint: string;
  /** Low-emphasis grey for neutral status. */
  neutral: string;
  onNeutral: string;
  neutralTint: string;
  onNeutralTint: string;
  /** Translucent fill layered over the blur for glass surfaces. */
  glassFill: string;
  glassBorder: string;
  focusRing: string;
  /** Off-state track of switches and similar controls (iOS system fill). */
  controlTrack: string;
  /** Thumb of switches and sliders. */
  controlThumb: string;
  /** Filled background of text fields (iOS tertiary system fill). */
  fieldFill: string;
  /** Dims the screen behind sheets and dialogs. */
  scrim: string;
}

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: {
    families: typeof fontFamilies;
    sizes: typeof fontSizes;
    weights: typeof fontWeights;
    lineHeights: typeof lineHeights;
  };
  minTouchTarget: number;
  motion: typeof motion;
  shadows: typeof shadows;
  disabledOpacity: number;
}

const shared = {
  spacing,
  radii,
  typography: {
    families: fontFamilies,
    sizes: fontSizes,
    weights: fontWeights,
    lineHeights,
  },
  minTouchTarget,
  motion,
  shadows,
  disabledOpacity,
};

export const lightTheme: Theme = {
  scheme: 'light',
  colors: {
    background: palette.mist50,
    surface: palette.white,
    border: palette.mist200,
    text: palette.ink900,
    textMuted: palette.ink500,
    primary: palette.indigo500,
    primaryPressed: palette.indigo600,
    onPrimary: palette.white,
    accent: palette.lime400,
    onAccent: palette.ink900,
    primaryTint: 'rgba(91, 91, 247, 0.12)',
    onPrimaryTint: palette.indigo600,
    danger: palette.red600,
    onDanger: palette.white,
    dangerTint: 'rgba(217, 45, 79, 0.12)',
    onDangerTint: palette.red700,
    success: palette.green600,
    onSuccess: palette.white,
    successTint: 'rgba(30, 142, 78, 0.14)',
    onSuccessTint: palette.green700,
    warning: palette.amber400,
    onWarning: palette.ink900,
    warningTint: 'rgba(242, 176, 30, 0.18)',
    onWarningTint: palette.amber800,
    neutral: palette.ink500,
    onNeutral: palette.white,
    neutralTint: 'rgba(17, 17, 39, 0.08)',
    onNeutralTint: palette.ink700,
    glassFill: 'rgba(255, 255, 255, 0.55)',
    glassBorder: 'rgba(255, 255, 255, 0.7)',
    focusRing: palette.indigo400,
    controlTrack: 'rgba(120, 120, 128, 0.16)',
    controlThumb: palette.white,
    fieldFill: 'rgba(118, 118, 128, 0.12)',
    scrim: 'rgba(11, 11, 20, 0.4)',
  },
  ...shared,
};

export const darkTheme: Theme = {
  scheme: 'dark',
  colors: {
    background: palette.midnight950,
    surface: palette.midnight900,
    border: palette.midnight800,
    text: palette.mist100,
    textMuted: palette.mist200,
    primary: palette.indigo500,
    primaryPressed: palette.indigo400,
    onPrimary: palette.white,
    accent: palette.lime400,
    onAccent: palette.ink900,
    primaryTint: 'rgba(91, 91, 247, 0.2)',
    onPrimaryTint: palette.indigo300,
    danger: palette.red600,
    onDanger: palette.white,
    dangerTint: 'rgba(217, 45, 79, 0.22)',
    onDangerTint: palette.red300,
    success: palette.green600,
    onSuccess: palette.white,
    successTint: 'rgba(30, 142, 78, 0.22)',
    onSuccessTint: palette.green300,
    warning: palette.amber400,
    onWarning: palette.ink900,
    warningTint: 'rgba(242, 176, 30, 0.18)',
    onWarningTint: palette.amber300,
    neutral: palette.mist200,
    onNeutral: palette.ink900,
    neutralTint: 'rgba(255, 255, 255, 0.12)',
    onNeutralTint: palette.mist200,
    glassFill: 'rgba(255, 255, 255, 0.12)',
    glassBorder: 'rgba(255, 255, 255, 0.22)',
    focusRing: palette.lime400,
    controlTrack: 'rgba(120, 120, 128, 0.32)',
    controlThumb: palette.white,
    fieldFill: 'rgba(118, 118, 128, 0.24)',
    scrim: 'rgba(0, 0, 0, 0.6)',
  },
  ...shared,
};

export const themes: Record<ColorScheme, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};

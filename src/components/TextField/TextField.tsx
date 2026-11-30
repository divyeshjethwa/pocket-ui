import { Eye, EyeSlash, XCircle } from 'phosphor-react-native';
import { cloneElement, isValidElement, useState, type ReactElement, type Ref } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputBlurEvent,
  type TextInputFocusEvent,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../../theme';

/** Props an icon element may receive. Phosphor icons accept all three. */
export interface TextFieldIconProps {
  color?: string;
  size?: number;
  weight?: string;
}

export interface TextFieldProps extends Omit<
  TextInputProps,
  'style' | 'editable' | 'placeholderTextColor'
> {
  /** Visible label above the field. Also the field's accessible name. */
  label: string;
  /**
   * Hide the label visually but keep it for screen readers, e.g. for a search box
   * whose placeholder and icon already make its purpose clear.
   * @default false
   */
  labelHidden?: boolean;
  /** Current text. The field is controlled: update this in `onChangeText`. */
  value: string;
  /** Called with the new text on every change. */
  onChangeText?: (text: string) => void;
  /** Hint shown under the field when there's no error. */
  helperText?: string;
  /**
   * Error message shown under the field in red; the border turns red and the
   * message is announced to screen readers. Pass `undefined` when valid.
   */
  error?: string;
  /** Dims the field and stops editing. */
  disabled?: boolean;
  /** Icon at the start of the field, e.g. `<MagnifyingGlass />`. */
  leftIcon?: ReactElement<TextFieldIconProps>;
  /** Icon at the end of the field (hidden while the clear or password button shows). */
  rightIcon?: ReactElement<TextFieldIconProps>;
  /**
   * Shows an iOS-style clear (×) button while the field has focus and text.
   * @default true
   */
  clearButton?: boolean;
  /**
   * Password mode: hides the text and adds a show/hide button.
   * @default false
   */
  secureTextEntry?: boolean;
  /** Ref to the underlying TextInput, e.g. to call `focus()`. */
  ref?: Ref<TextInputInstance>;
  /** Extra styles for the outer container (margins, width). */
  style?: StyleProp<ViewStyle>;
}

const FIELD_HEIGHT = 44;
const ICON_SIZE = 20;

/**
 * A labelled text field in the iOS filled style: label above, helper or error
 * text below, a clear button while typing, and an optional password toggle.
 */
export function TextField({
  label,
  labelHidden = false,
  value,
  onChangeText,
  helperText,
  error,
  disabled = false,
  leftIcon,
  rightIcon,
  clearButton = true,
  secureTextEntry = false,
  multiline,
  ref,
  style,
  testID,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const hasError = Boolean(error);
  const showClear = clearButton && focused && value.length > 0 && !disabled && !secureTextEntry;

  const borderColor = hasError
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : 'transparent';

  const icon = (el: ReactElement<TextFieldIconProps> | undefined) =>
    el && isValidElement<TextFieldIconProps>(el)
      ? cloneElement(el, {
          color: el.props.color ?? theme.colors.textMuted,
          size: el.props.size ?? ICON_SIZE,
          weight: el.props.weight ?? 'regular',
        })
      : null;

  const handleFocus = (e: TextInputFocusEvent) => {
    setFocused(true);
    onFocus?.(e);
  };
  const handleBlur = (e: TextInputBlurEvent) => {
    setFocused(false);
    onBlur?.(e);
  };

  const message = error ?? helperText;

  return (
    <View style={[styles.container, { gap: theme.spacing.xs + theme.spacing.xxs }, style]}>
      {!labelHidden && (
        <Text
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.families.body,
            fontSize: theme.typography.sizes.sm,
            fontWeight: theme.typography.weights.medium,
          }}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.field,
          {
            minHeight: multiline ? FIELD_HEIGHT * 2 + theme.spacing.md : FIELD_HEIGHT,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.fieldFill,
            borderColor,
            paddingHorizontal: theme.spacing.md,
            gap: theme.spacing.sm,
            alignItems: multiline ? 'flex-start' : 'center',
          },
          // Disabled fields stay readable (people often need to read or copy the value):
          // the fill fades and the text turns muted, but contrast stays above 4.5:1.
          disabled && { backgroundColor: 'transparent', borderColor: theme.colors.border },
        ]}
      >
        {leftIcon && <View style={multiline && styles.iconTop}>{icon(leftIcon)}</View>}

        <TextInput
          ref={ref}
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          editable={!disabled}
          multiline={multiline}
          secureTextEntry={secureTextEntry && !revealed}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel={label}
          accessibilityHint={message}
          accessibilityState={{ disabled }}
          aria-disabled={disabled || undefined}
          aria-invalid={hasError || undefined}
          {...inputProps}
          style={[
            styles.input,
            {
              color: disabled ? theme.colors.textMuted : theme.colors.text,
              fontFamily: theme.typography.families.body,
              fontSize: theme.typography.sizes.md,
              paddingVertical: theme.spacing.md - theme.spacing.xxs,
            },
            multiline && styles.multiline,
            // The border colour is the focus indicator; hide the browser outline.
            Platform.OS === 'web' && styles.noOutline,
          ]}
        />

        {showClear && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear text"
            hitSlop={8}
            // Keep focus in the field while clearing.
            onPressIn={(e) => e.preventDefault?.()}
            onPress={() => onChangeText?.('')}
            style={styles.trailingButton}
          >
            <XCircle size={ICON_SIZE} weight="fill" color={theme.colors.textMuted} />
          </Pressable>
        )}

        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            hitSlop={8}
            disabled={disabled}
            onPress={() => setRevealed((r) => !r)}
            style={styles.trailingButton}
          >
            {revealed ? (
              <EyeSlash size={ICON_SIZE} color={theme.colors.textMuted} />
            ) : (
              <Eye size={ICON_SIZE} color={theme.colors.textMuted} />
            )}
          </Pressable>
        )}

        {rightIcon && !showClear && !secureTextEntry && (
          <View style={multiline && styles.iconTop}>{icon(rightIcon)}</View>
        )}
      </View>

      {message && (
        <Text
          // Announce errors as they appear (aria-live on web, a live region on Android).
          accessibilityLiveRegion={hasError ? 'polite' : 'none'}
          style={{
            color: hasError ? theme.colors.onDangerTint : theme.colors.textMuted,
            fontFamily: theme.typography.families.body,
            fontSize: theme.typography.sizes.xs,
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
  },
  field: {
    flexDirection: 'row',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minWidth: 0,
  },
  multiline: {
    textAlignVertical: 'top',
    minHeight: FIELD_HEIGHT * 2,
  },
  iconTop: {
    paddingTop: 12,
  },
  trailingButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 24,
    minHeight: 24,
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});

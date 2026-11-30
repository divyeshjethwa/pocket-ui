import { CaretUpDown } from 'phosphor-react-native';
import type { ReactElement } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { webAria } from '../../platform/aria';
import { useTheme } from '../../theme';
import { Menu, type MenuEntry } from '../Menu';

export type SelectValue = string | number;

export interface SelectOption<V extends SelectValue = string> {
  label: string;
  value: V;
  disabled?: boolean;
}

interface SelectBaseProps<V extends SelectValue> {
  /** Choices, top to bottom. */
  options: SelectOption<V>[];
  /** Visible label above a `field` select. Also part of the accessible name. */
  label?: string;
  /** Shown when nothing is selected. @default 'Select…' */
  placeholder?: string;
  /** Hint under a `field` select. */
  helperText?: string;
  /** Error under a `field` select; turns the border red. */
  error?: string;
  disabled?: boolean;
  /**
   * `field`: full-width, labelled, like TextField.
   * `compact`: a small pill, e.g. a "Rows per page" picker in a table footer.
   * @default 'field'
   */
  variant?: 'field' | 'compact';
  /** Accessible name when there's no visible `label`, e.g. "Rows per page". */
  accessibilityLabel?: string;
  /** Used to find the trigger in tests. */
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export interface SingleSelectProps<V extends SelectValue> extends SelectBaseProps<V> {
  multiple?: false;
  /** Selected value, or `null` for none. Controlled. */
  value: V | null;
  onValueChange: (value: V) => void;
}

export interface MultiSelectProps<V extends SelectValue> extends SelectBaseProps<V> {
  /** Lets the user pick several values; the menu stays open while choosing. */
  multiple: true;
  value: V[];
  onValueChange: (value: V[]) => void;
}

export type SelectProps<V extends SelectValue = string> =
  SingleSelectProps<V> | MultiSelectProps<V>;

/**
 * Pick one or several values from an iOS-style pop-up menu. The trigger shows the
 * current choice with the iOS "up and down" chevron; options get checkmarks.
 */
export function Select<V extends SelectValue = string>(props: MultiSelectProps<V>): ReactElement;
export function Select<V extends SelectValue = string>(props: SingleSelectProps<V>): ReactElement;
export function Select<V extends SelectValue = string>(props: SelectProps<V>): ReactElement {
  const {
    options,
    label,
    placeholder = 'Select…',
    helperText,
    error,
    disabled = false,
    variant = 'field',
    accessibilityLabel,
    testID,
    style,
  } = props;
  const theme = useTheme();
  const { focusVisible, onFocus, onBlur } = useFocusVisible();

  const selected = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const selectedOptions = options.filter((o) => selected.includes(o.value));
  const valueText =
    selectedOptions.length === 0
      ? ''
      : selectedOptions.length <= 2
        ? selectedOptions.map((o) => o.label).join(', ')
        : `${selectedOptions.length} selected`;

  const choose = (value: V) => {
    if (props.multiple) {
      const next = props.value.includes(value)
        ? props.value.filter((v) => v !== value)
        : [...props.value, value];
      props.onValueChange(next);
    } else {
      props.onValueChange(value);
    }
  };

  const items: MenuEntry[] = options.map((o) => ({
    key: String(o.value),
    label: o.label,
    disabled: o.disabled,
    checked: selected.includes(o.value),
    onSelect: () => choose(o.value),
  }));

  const name = label ?? accessibilityLabel ?? '';
  const compact = variant === 'compact';
  const hasError = Boolean(error);
  const message = error ?? helperText;

  return (
    <View
      style={[
        compact ? styles.compactContainer : styles.container,
        { gap: theme.spacing.xs + theme.spacing.xxs },
        style,
      ]}
    >
      {label && !compact && (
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
      <Menu
        items={items}
        selectionMode={props.multiple ? 'multiple' : 'single'}
        accessibilityLabel={name || 'Options'}
        matchTriggerWidth={!compact}
        trigger={({ onPress, expanded }) => (
          <Pressable
            testID={testID}
            onPress={onPress}
            onFocus={onFocus}
            onBlur={onBlur}
            disabled={disabled}
            accessibilityRole="button"
            // Name = label + visible value, so voice control matches what's on screen.
            accessibilityLabel={[name, valueText || placeholder].filter(Boolean).join(', ')}
            accessibilityHint={message}
            accessibilityState={{ disabled, expanded }}
            aria-expanded={expanded}
            {...webAria({ 'aria-haspopup': 'menu' })}
            style={[
              styles.trigger,
              {
                backgroundColor: theme.colors.fieldFill,
                borderColor: hasError
                  ? theme.colors.danger
                  : expanded
                    ? theme.colors.primary
                    : 'transparent',
                gap: theme.spacing.sm,
              },
              compact
                ? {
                    minHeight: 32,
                    paddingHorizontal: theme.spacing.md,
                    borderRadius: theme.radii.pill,
                  }
                : {
                    minHeight: 44,
                    paddingHorizontal: theme.spacing.md,
                    borderRadius: theme.radii.md,
                    alignSelf: 'stretch',
                  },
              Platform.OS === 'web' &&
                (focusVisible
                  ? {
                      outlineStyle: 'solid',
                      outlineWidth: 2,
                      outlineOffset: 2,
                      outlineColor: theme.colors.focusRing,
                    }
                  : styles.noOutline),
              disabled && { opacity: theme.disabledOpacity },
            ]}
            hitSlop={compact ? 6 : undefined}
          >
            <Text
              numberOfLines={1}
              style={[
                !compact && styles.value,
                {
                  color: valueText ? theme.colors.text : theme.colors.textMuted,
                  fontFamily: theme.typography.families.body,
                  fontSize: compact ? theme.typography.sizes.sm : theme.typography.sizes.md,
                  fontWeight: compact
                    ? theme.typography.weights.semibold
                    : theme.typography.weights.regular,
                },
              ]}
            >
              {valueText || placeholder}
            </Text>
            <CaretUpDown size={compact ? 14 : 18} weight="bold" color={theme.colors.textMuted} />
          </Pressable>
        )}
      />
      {message && !compact && (
        <Text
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
  compactContainer: {
    alignSelf: 'flex-start',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  value: {
    flex: 1,
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});

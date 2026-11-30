import { Check } from 'phosphor-react-native';
import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native';

import { webAria } from '../../platform/aria';
import { lightImpact } from '../../platform/haptics';
import { useTheme } from '../../theme';
import { Popover, type PopoverPlacement } from '../Popover';

/** Props an icon element may receive. Phosphor icons accept all three. */
export interface MenuIconProps {
  color?: string;
  size?: number;
  weight?: string;
}

export interface MenuItem {
  /** Unique key. */
  key: string;
  /** Visible text. */
  label: string;
  /** Icon shown at the end of the row, as in iOS menus. */
  icon?: ReactElement<MenuIconProps>;
  /** Called when the item is chosen. */
  onSelect?: () => void;
  /** Red text, for actions that delete or can't be undone. */
  destructive?: boolean;
  disabled?: boolean;
  /** Shows a checkmark (with `selectionMode` 'single' or 'multiple'). */
  checked?: boolean;
}

/** A separator draws a thicker gap between groups of items, like iOS. */
export type MenuEntry = MenuItem | 'separator';

export interface MenuTriggerProps {
  /** Opens or closes the menu. */
  onPress: () => void;
  /** Whether the menu is open, for `aria-expanded`. */
  expanded: boolean;
  /** Always true: tells screen readers the trigger opens a menu. */
  hasPopup: true;
}

export interface MenuProps {
  /** Items and separators, top to bottom. */
  items: MenuEntry[];
  /**
   * Renders the trigger. Spread the props onto a Button (or any pressable):
   * `trigger={(props) => <Button {...props}>Sort</Button>}`.
   */
  trigger: (props: MenuTriggerProps) => ReactElement;
  /** Accessible name of the menu, e.g. "Sort by". */
  accessibilityLabel: string;
  /**
   * `none`: plain actions. `single` / `multiple`: items show checkmarks and are
   * announced as radio or checkbox menu items.
   * @default 'none'
   */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Close after an item is chosen. @default true, except for 'multiple' */
  closeOnSelect?: boolean;
  /** @default 'bottom-start' */
  placement?: PopoverPlacement;
  /** Make the menu at least as wide as its trigger. */
  matchTriggerWidth?: boolean;
  /** Controlled open state (optional). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Used to find the menu in tests. */
  testID?: string;
}

const ITEM_HEIGHT = 44;

/**
 * An iOS-style pop-up menu anchored to its trigger: checkmarks, destructive items,
 * icons and separators. On web it follows the ARIA menu pattern: arrow keys,
 * Home/End, Enter or Space to choose, Escape or Tab to close, and focus returns
 * to the trigger.
 */
export function Menu({
  items,
  trigger,
  accessibilityLabel,
  selectionMode = 'none',
  closeOnSelect,
  placement,
  matchTriggerWidth = false,
  open: openProp,
  onOpenChange,
  testID,
}: MenuProps) {
  const theme = useTheme();
  const anchorRef = useRef<ViewInstance | null>(null);
  const itemRefs = useRef<(ViewInstance | null)[]>([]);
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const shouldClose = closeOnSelect ?? selectionMode !== 'multiple';

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const focusTrigger = useCallback(() => {
    if (Platform.OS !== 'web') return;
    const node = anchorRef.current as unknown as HTMLElement | null;
    const target = node?.querySelector<HTMLElement>('[tabindex="0"], button, [role="button"]');
    target?.focus();
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    focusTrigger();
  }, [focusTrigger, setOpen]);

  const enabled = items
    .map((entry, index) => ({ entry, index }))
    .filter(
      (x): x is { entry: MenuItem; index: number } => x.entry !== 'separator' && !x.entry.disabled,
    );

  const focusItem = useCallback((index: number | undefined) => {
    if (index === undefined) return;
    (itemRefs.current[index] as unknown as { focus?: () => void } | null)?.focus?.();
  }, []);

  // When opened on web, move focus into the menu: the checked item, else the first.
  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const target = enabled.find((x) => x.entry.checked) ?? enabled[0];
    const id = setTimeout(() => focusItem(target?.index), 30);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per open
  }, [open]);

  const choose = (item: MenuItem) => {
    if (item.disabled) return;
    if (Platform.OS !== 'web') lightImpact();
    item.onSelect?.();
    if (shouldClose) close();
  };

  const onKeyDown = (event: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
    const { key } = event.nativeEvent;
    const active = Platform.OS === 'web' ? (document.activeElement as Element | null) : null;
    const current = enabled.findIndex(
      (x) => (itemRefs.current[x.index] as unknown as Element | null) === active,
    );
    const move = (to: number) => {
      event.preventDefault?.();
      const target = enabled[(to + enabled.length) % enabled.length];
      focusItem(target?.index);
    };
    if (key === 'ArrowDown') move(current + 1);
    else if (key === 'ArrowUp') move(current < 0 ? enabled.length - 1 : current - 1);
    else if (key === 'Home') move(0);
    else if (key === 'End') move(enabled.length - 1);
    else if (key === ' ' && current >= 0) {
      event.preventDefault?.();
      const item = enabled[current];
      if (item) choose(item.entry);
    } else if (key === 'Tab') close();
  };

  const itemRole =
    selectionMode === 'single'
      ? 'menuitemradio'
      : selectionMode === 'multiple'
        ? 'menuitemcheckbox'
        : 'menuitem';

  return (
    <>
      <View
        ref={anchorRef}
        collapsable={false}
        style={{ alignSelf: matchTriggerWidth ? 'stretch' : 'flex-start' }}
      >
        {trigger({ onPress: () => setOpen(!open), expanded: open, hasPopup: true })}
      </View>
      <Popover
        visible={open}
        onClose={close}
        anchorRef={anchorRef}
        placement={placement}
        matchAnchorWidth={matchTriggerWidth}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        <ScrollView
          bounces={false}
          accessibilityLabel={accessibilityLabel}
          onKeyDown={Platform.OS === 'web' ? onKeyDown : undefined}
          {...webAria({ role: 'menu', 'aria-orientation': 'vertical' })}
        >
          {items.map((entry, index) => {
            if (entry === 'separator') {
              return (
                <View
                  key={`separator-${index}`}
                  aria-hidden
                  style={{ height: theme.spacing.sm, backgroundColor: theme.colors.fieldFill }}
                />
              );
            }
            const color = entry.destructive ? theme.colors.onDangerTint : theme.colors.text;
            const next = items[index + 1];
            const showDivider = next !== undefined && next !== 'separator';
            return (
              <Pressable
                key={entry.key}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                onPress={() => choose(entry)}
                disabled={entry.disabled}
                accessibilityRole="menuitem"
                accessibilityState={{
                  disabled: entry.disabled,
                  checked: selectionMode === 'none' ? undefined : Boolean(entry.checked),
                }}
                {...webAria({
                  role: itemRole,
                  tabIndex: -1,
                  'aria-checked': selectionMode === 'none' ? undefined : Boolean(entry.checked),
                })}
                style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => [
                  styles.item,
                  {
                    minHeight: ITEM_HEIGHT,
                    paddingHorizontal: theme.spacing.lg,
                    gap: theme.spacing.md,
                    borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
                    borderColor: theme.colors.border,
                  },
                  (pressed || focused) && { backgroundColor: theme.colors.fieldFill },
                  entry.disabled && { opacity: theme.disabledOpacity },
                  Platform.OS === 'web' && styles.noOutline,
                ]}
              >
                {selectionMode !== 'none' && (
                  <View style={styles.check}>
                    {entry.checked && (
                      <Check size={16} weight="bold" color={theme.colors.onPrimaryTint} />
                    )}
                  </View>
                )}
                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    {
                      color,
                      fontFamily: theme.typography.families.body,
                      fontSize: theme.typography.sizes.md,
                    },
                  ]}
                >
                  {entry.label}
                </Text>
                {entry.icon &&
                  isValidElement<MenuIconProps>(entry.icon) &&
                  cloneElement(entry.icon, {
                    color: entry.icon.props.color ?? color,
                    size: entry.icon.props.size ?? 20,
                    weight: entry.icon.props.weight ?? 'regular',
                  })}
              </Pressable>
            );
          })}
        </ScrollView>
      </Popover>
    </>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  check: {
    width: 16,
  },
  label: {
    flex: 1,
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});

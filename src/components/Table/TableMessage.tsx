import { MagnifyingGlass, Tray, WarningCircle } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Button } from '../Button';

export interface TableMessageProps {
  kind: 'empty' | 'no-results' | 'error';
  title: string;
  description?: string;
  /** Primary action, e.g. Retry or Clear filters. */
  action?: ReactNode;
}

/** Empty, no-results and error states shown in place of rows. */
export function TableMessage({ kind, title, description, action }: TableMessageProps) {
  const theme = useTheme();
  const Icon = kind === 'error' ? WarningCircle : kind === 'no-results' ? MagnifyingGlass : Tray;
  return (
    <View
      // Errors are announced as soon as they appear.
      role={kind === 'error' ? 'alert' : 'status'}
      style={[styles.box, { padding: theme.spacing.xxl, gap: theme.spacing.sm }]}
    >
      <Icon
        size={36}
        color={kind === 'error' ? theme.colors.onDangerTint : theme.colors.textMuted}
      />
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.families.heading,
          fontSize: theme.typography.sizes.lg,
          fontWeight: theme.typography.weights.semibold,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.typography.families.body,
            fontSize: theme.typography.sizes.sm,
            textAlign: 'center',
            maxWidth: 360,
          }}
        >
          {description}
        </Text>
      )}
      {action && <View style={{ marginTop: theme.spacing.sm }}>{action}</View>}
    </View>
  );
}

/** Builds the right message for the table's current state, or null when there are rows. */
export function tableMessage(options: {
  error?: string;
  onRetry?: () => void;
  hasRows: boolean;
  filtered: boolean;
  onClearFilters: () => void;
  emptyState?: { title: string; description?: string; action?: ReactNode };
}): ReactNode | null {
  const { error, onRetry, hasRows, filtered, onClearFilters, emptyState } = options;
  if (error) {
    return (
      <TableMessage
        kind="error"
        title="Couldn't load this table"
        description={error}
        action={onRetry && <Button onPress={onRetry}>Retry</Button>}
      />
    );
  }
  if (hasRows) return null;
  if (filtered) {
    return (
      <TableMessage
        kind="no-results"
        title="No matching results"
        description="Try a different search or remove some filters."
        action={
          <Button variant="secondary" onPress={onClearFilters}>
            Clear search and filters
          </Button>
        }
      />
    );
  }
  return (
    <TableMessage
      kind="empty"
      title={emptyState?.title ?? 'Nothing here yet'}
      description={emptyState?.description}
      action={emptyState?.action}
    />
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
});

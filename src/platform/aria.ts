import { Platform } from 'react-native';

/**
 * ARIA roles and attributes that react-native-web renders but React Native's
 * TypeScript types don't list yet (menus, listboxes, pop-up triggers).
 * Returns them only on web, typed so they can be spread onto any RN component.
 */
export interface WebAria {
  role?: 'menu' | 'menuitem' | 'menuitemradio' | 'menuitemcheckbox' | 'listbox' | 'option';
  'aria-label'?: string;
  'aria-haspopup'?: 'menu' | 'listbox' | 'dialog' | boolean;
  'aria-controls'?: string;
  'aria-checked'?: boolean | 'mixed';
  'aria-orientation'?: 'horizontal' | 'vertical';
  'aria-sort'?: 'ascending' | 'descending' | 'none';
  'aria-rowcount'?: number;
  'aria-rowindex'?: number;
  'aria-colcount'?: number;
  'aria-colspan'?: number;
  'aria-multiselectable'?: boolean;
  'aria-level'?: number;
  tabIndex?: 0 | -1;
}

export function webAria(attrs: WebAria): Record<never, never> {
  if (Platform.OS !== 'web') return {};
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) out[key] = value;
  }
  return out;
}

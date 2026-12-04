import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { MapPin } from 'phosphor-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { useTheme } from '../../theme';
import { Button } from '../Button';
import { Switch } from '../Switch';
import { TextField } from '../TextField';
import { BottomSheet, type BottomSheetProps } from './BottomSheet';

const meta = {
  title: 'Components/BottomSheet',
  component: BottomSheet,
  args: {
    visible: false,
    onClose: () => {},
    children: null,
  },
  argTypes: {
    children: { control: false },
    footer: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'An iOS-style sheet that slides up from the bottom. It rests at one or more heights (`content`, `medium`, `large`), follows your finger when dragged, and closes with a swipe down, a backdrop tap, the close button, Escape or back. On wide screens it becomes a centred dialog (turn off with `adaptive={false}`; most stories here do, so you can drag the sheet on a desktop screen). Keyboard focus stays inside while it is open and returns to the trigger afterwards. Under Reduce Motion it fades instead of sliding.',
      },
    },
  },
  decorators: [
    (Story) => (
      <View style={{ minHeight: 120 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof BottomSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A trigger button and a sheet; the sheet's props come from the story. */
function Demo({
  label,
  sheet,
}: {
  label: string;
  sheet: (close: () => void) => Omit<BottomSheetProps, 'visible' | 'onClose'>;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <View style={{ alignItems: 'flex-start' }}>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        {label}
      </Button>
      <BottomSheet visible={open} onClose={close} {...sheet(close)} />
    </View>
  );
}

function Body({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <Text
      style={{
        color: theme.colors.textMuted,
        fontFamily: theme.typography.families.body,
        fontSize: theme.typography.sizes.sm,
        lineHeight: theme.typography.sizes.sm * theme.typography.lineHeights.normal,
      }}
    >
      {children}
    </Text>
  );
}

function SettingsContent() {
  const theme = useTheme();
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(false);
  const [digest, setDigest] = useState(true);
  return (
    <View style={{ gap: theme.spacing.lg }}>
      <Switch label="Push notifications" value={push} onValueChange={setPush} />
      <Switch
        label="Email"
        description="Receipts and account changes"
        value={email}
        onValueChange={setEmail}
      />
      <Switch
        label="Weekly digest"
        description="A summary every Monday"
        value={digest}
        onValueChange={setDigest}
      />
    </View>
  );
}

/** Sized to its content, with a pinned footer action. */
export const Basic: Story = {
  render: () => (
    <Demo
      label="Notification settings"
      sheet={(close) => ({
        title: 'Notifications',
        adaptive: false,
        children: <SettingsContent />,
        footer: (
          <Button fullWidth onPress={close}>
            Done
          </Button>
        ),
      })}
    />
  ),
};

const cities = [
  'Amsterdam',
  'Barcelona',
  'Berlin',
  'Bristol',
  'Copenhagen',
  'Dublin',
  'Edinburgh',
  'Helsinki',
  'Lisbon',
  'London',
  'Lyon',
  'Madrid',
  'Manchester',
  'Milan',
  'Munich',
  'Oslo',
  'Paris',
  'Porto',
  'Prague',
  'Rome',
  'Stockholm',
  'Valencia',
  'Vienna',
  'Zurich',
];

function CityList({ onPick }: { onPick: (city: string) => void }) {
  const theme = useTheme();
  return (
    <View>
      {cities.map((city) => (
        <Pressable
          key={city}
          role="button"
          onPress={() => onPick(city)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            minHeight: theme.minTouchTarget,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <MapPin size={20} color={theme.colors.primary} />
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.families.body,
              fontSize: theme.typography.sizes.md,
            }}
          >
            {city}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/**
 * Rests at half or almost full height. Drag the grabber or header between them, tap the
 * grabber to switch, or swipe down to close. The list scrolls inside the sheet.
 */
export const Detents: Story = {
  render: () => <DetentsExample />,
};

function DetentsExample() {
  const [city, setCity] = useState('London');
  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Body>{`Office: ${city}`}</Body>
      <Demo
        label="Choose office"
        sheet={(close) => ({
          title: 'Choose office',
          adaptive: false,
          detents: ['medium', 'large'],
          children: (
            <CityList
              onPick={(c) => {
                setCity(c);
                close();
              }}
            />
          ),
        })}
      />
    </View>
  );
}

/** Moves up with the keyboard on iOS. The footer stays reachable while typing. */
export const WithForm: Story = {
  render: () => (
    <Demo
      label="Add note"
      sheet={(close) => ({
        title: 'New note',
        adaptive: false,
        children: <NoteForm />,
        footer: (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Button variant="secondary" fullWidth onPress={close}>
                Cancel
              </Button>
            </View>
            <View style={{ flex: 1 }}>
              <Button fullWidth onPress={close}>
                Save
              </Button>
            </View>
          </View>
        ),
      })}
    />
  ),
};

function NoteForm() {
  const theme = useTheme();
  const [subject, setSubject] = useState('');
  const [note, setNote] = useState('');
  return (
    <View style={{ gap: theme.spacing.lg }}>
      <TextField label="Subject" value={subject} onChangeText={setSubject} />
      <TextField label="Note" value={note} onChangeText={setNote} multiline numberOfLines={4} />
    </View>
  );
}

/**
 * Needs an explicit choice: swipe, backdrop tap, Escape and back don't close it,
 * and there's no close button.
 */
export const Confirmation: Story = {
  render: () => (
    <Demo
      label="Discard draft"
      sheet={(close) => ({
        title: 'Discard this draft?',
        adaptive: false,
        dismissible: false,
        showCloseButton: false,
        children: <Body>Your changes to this note will be lost. This can’t be undone.</Body>,
        footer: (
          <View style={{ gap: 8 }}>
            <Button variant="destructive" fullWidth onPress={close}>
              Discard
            </Button>
            <Button variant="ghost" fullWidth onPress={close}>
              Keep editing
            </Button>
          </View>
        ),
      })}
    />
  ),
};

/**
 * With `adaptive` on (the default), wide screens get a centred dialog and phones get the
 * sheet. Switch the viewport to Mobile to compare.
 */
export const Adaptive: Story = {
  render: () => (
    <Demo
      label="Notification settings"
      sheet={(close) => ({
        title: 'Notifications',
        children: <SettingsContent />,
        footer: (
          <Button fullWidth onPress={close}>
            Done
          </Button>
        ),
      })}
    />
  ),
};

/** Opens from its trigger, names itself, and closes from the close button. */
export const OpenAndClose: Story = {
  render: () => (
    <Demo
      label="Notification settings"
      sheet={() => ({
        title: 'Notifications',
        adaptive: false,
        testID: 'sheet',
        children: <SettingsContent />,
      })}
    />
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Notification settings' }),
    );
    const dialog = await body.findByRole('dialog', { name: 'Notifications' });
    await expect(within(dialog).getByRole('heading', { name: 'Notifications' })).toBeVisible();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};

/** Left open after the story's interaction, so the accessibility checks cover the open sheet. */
export const Opened: Story = {
  render: () => (
    <Demo
      label="Choose office"
      sheet={() => ({
        title: 'Choose office',
        adaptive: false,
        detents: ['medium', 'large'],
        children: <CityList onPick={() => {}} />,
        footer: <Button fullWidth>Done</Button>,
      })}
    />
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Choose office' }));
    const dialog = await body.findByRole('dialog', { name: 'Choose office' });
    await expect(within(dialog).getByRole('button', { name: 'Resize sheet' })).toBeVisible();
  },
};

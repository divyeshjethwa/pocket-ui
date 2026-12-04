# PocketUI

[![CI](https://github.com/divyeshjethwa/pocket-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/divyeshjethwa/pocket-ui/actions/workflows/ci.yml)

**Pocket-sized React Native components, production-ready on every screen.**

**[→ Open the live Storybook](https://pocketui.netlify.app/)**

PocketUI is a library of reusable, responsive React Native components. One TypeScript codebase renders on iOS, Android and the web, and every component is documented in a live Storybook that redeploys automatically on each merge to `main`.

> **Live Storybook:** [pocketui.netlify.app](https://pocketui.netlify.app/)
> **Status:** 12 components, including a full data Table. More landing regularly.

## Screenshots

<p align="center">
  <img src="docs/screenshots/welcome.png" alt="PocketUI Storybook welcome page with tagline, stack and links" width="100%" />
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/button-light.png" alt="Button in every variant and size, light theme" /></td>
    <td width="50%"><img src="docs/screenshots/button-dark.png" alt="Button in every variant and size, dark theme, with frosted glass buttons" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Button</b> — primary, tinted, plain, destructive, glass</sub></td>
    <td align="center"><sub><b>Dark mode</b> — frosted glass over colour</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/card-light.png" alt="Product card with media, badges and footer buttons, light theme" /></td>
    <td width="50%"><img src="docs/screenshots/switch-dark.png" alt="iOS-style switches in Settings rows, dark theme" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Card</b> — media, badges, footer actions</sub></td>
    <td align="center"><sub><b>Switch</b> — iOS Settings rows</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/textfield-light.png" alt="Sign-up form with text fields, live validation and a password toggle" /></td>
    <td width="50%"><img src="docs/screenshots/badge-dark.png" alt="Status and count badges in a list, dark theme" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>TextField</b> — live validation, password toggle</sub></td>
    <td align="center"><sub><b>Badge</b> — statuses and counts</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/table-light.png" alt="Contacts table with search, filters, sorting, selection and status badges" /></td>
    <td width="50%"><img src="docs/screenshots/table-phone-dark.png" alt="Call log table as cards on a phone, dark theme" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Table</b> — sort, filter, select, sticky header</sub></td>
    <td align="center"><sub><b>Table on a phone</b> — rows become cards</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/colors-light.png" alt="Theme colour roles in light mode" /></td>
    <td width="50%"><img src="docs/screenshots/colors-dark-a11y.png" alt="Theme colour roles in dark mode with the accessibility panel showing no violations" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Light theme</b> — every semantic colour role</sub></td>
    <td align="center"><sub><b>Dark theme</b> — a11y panel: 0 violations</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/mobile-dark.png" alt="Storybook mobile viewport at 375 pixels wide in dark mode" /></td>
    <td width="50%" valign="middle">
      <b>Responsive by default.</b> The viewport toolbar previews every story at
      Mobile (375), Tablet (768) and Desktop (1280), in light and dark.
    </td>
  </tr>
</table>

## Why this repo exists

PocketUI is a personal project where I build front-end systems the way I would in production: typed component APIs, a token-driven theme, tests for every component, and CI/CD that keeps `main` always deployable.

## Native iOS feel

Components follow Apple's Human Interface Guidelines so they feel at home on iPhone, while still working on Android and the web:

- **Spring press feedback**: a subtle scale and dim on press (Reanimated), instead of a web-style hover or Android ripple
- **Haptics**: a light tap on press via `expo-haptics` (iOS and Android; off on web)
- **System font**: SF Pro on Apple devices, Roboto on Android; 17pt body text like iOS
- **44pt touch targets**, capsule buttons, and a translucent **glass** material inspired by iOS
- **Respects user settings**: Reduce Motion, Dynamic Type text scaling, and VoiceOver/TalkBack labels and states

## Stack

| Area       | Choice                                                          |
| ---------- | --------------------------------------------------------------- |
| Language   | TypeScript (strict)                                             |
| Components | React Native + `react-native-web`, on Expo SDK 58               |
| Docs       | Storybook (`@storybook/react-native-web-vite`), autodocs, a11y  |
| Styling    | Design tokens in `src/theme` — light and dark from day one      |
| Motion     | `react-native-reanimated` springs, `expo-haptics`               |
| Icons      | [Phosphor](https://phosphoricons.com) (any icon element works)  |
| Testing    | Jest + React Native Testing Library                             |
| Quality    | ESLint, Prettier, `tsc --noEmit`, enforced in CI                |
| a11y tests | Every story rendered in Chromium (Vitest + axe), light and dark |
| CI/CD      | GitHub Actions → Netlify                                        |

## Theme: Electric Midnight

| Token      | Value                                                         |
| ---------- | ------------------------------------------------------------- |
| Primary    | `#5B5BF7` indigo                                              |
| Accent     | `#C6F432` neon lime                                           |
| Background | `#F7F7FB` light / `#0B0B14` dark                              |
| Text       | `#111127` light / `#EDEDF7` dark                              |
| Radius     | 12px, pill buttons                                            |
| Danger     | `#D92D4F` (4.7:1 with white text)                             |
| Type       | Space Grotesk (headings), system font (body: SF Pro / Roboto) |

Components never hard-code colours or spacing; they read semantic roles from `useTheme()`.

## How to use

### Browse the Storybook

1. Run `npm run storybook` and open <http://localhost:6006>.
2. Start at **Welcome**, then pick a story from the sidebar.
3. Use the toolbar to switch **light / dark** theme and the **viewport** (mobile, tablet, desktop).
4. Open the **Docs** tab for props and usage, and the **Accessibility** panel for a11y checks.

### Use PocketUI in a React Native app

Wrap your app once in `ThemeProvider`, then use components and tokens from the same entry point.

```tsx
import { ArrowRight, Trash } from 'phosphor-react-native';
import { Button, ThemeProvider } from './src'; // the package entry point once published

export default function Checkout() {
  return (
    <ThemeProvider>
      <Button rightIcon={<ArrowRight />} onPress={pay} fullWidth size="lg">
        Pay now
      </Button>
      <Button variant="secondary" onPress={saveForLater}>
        Save for later
      </Button>
      <Button variant="destructive" leftIcon={<Trash />} loading={isDeleting} onPress={remove}>
        Remove
      </Button>
    </ThemeProvider>
  );
}
```

| Prop                     | Values                                                    | Default   |
| ------------------------ | --------------------------------------------------------- | --------- |
| `variant`                | `primary` `secondary` `ghost` `destructive` `glass`       | `primary` |
| `size`                   | `sm` (34pt, 44pt touch area) `md` (44pt) `lg` (50pt)      | `md`      |
| `loading` / `disabled`   | Spinner and busy state / dimmed; both block presses       | `false`   |
| `leftIcon` / `rightIcon` | Any icon element; colour, size and weight are set for you | —         |
| `fullWidth`              | Stretch to the container width                            | `false`   |
| `haptics`                | Light haptic tap on press (native only)                   | `true`    |

#### Badge

```tsx
<Badge tone="success">Paid</Badge>
<Badge appearance="solid" tone="danger" count={120} />  {/* shows "99+", reads "120 notifications" */}
<Badge dot accessibilityLabel="Unread" />
```

| Prop                 | Values                                                  | Default   |
| -------------------- | ------------------------------------------------------- | --------- |
| `tone`               | `neutral` `primary` `success` `warning` `danger`        | `primary` |
| `appearance`         | `tinted` (soft iOS fill) `solid`                        | `tinted`  |
| `size`               | `sm` `md`                                               | `md`      |
| `count` / `max`      | Number badge; above `max` shows `max+`                  | — / `99`  |
| `dot`                | Small dot with no text                                  | `false`   |
| `icon`               | Any icon element                                        | —         |
| `accessibilityLabel` | Overrides the announced label (counts and dots get one) | —         |

#### Switch

```tsx
const [wifi, setWifi] = useState(true);

<Switch value={wifi} onValueChange={setWifi} label="Wi-Fi" />  {/* Settings-style row */}
<Switch value={wifi} onValueChange={setWifi} accessibilityLabel="Wi-Fi" />  {/* bare switch */}
```

| Prop                    | Values                                                   | Default |
| ----------------------- | -------------------------------------------------------- | ------- |
| `value`                 | On or off (controlled)                                   | —       |
| `onValueChange`         | Called with the new value                                | —       |
| `label` / `description` | Turns it into a tappable Settings-style row              | —       |
| `disabled`              | Dims it and ignores presses                              | `false` |
| `stateLabels`           | "I" / "O" marks on the track (iOS On/Off Labels setting) | `false` |
| `haptics`               | Light haptic tap on toggle (native only)                 | `true`  |

#### TextField

```tsx
const [email, setEmail] = useState('');

<TextField
  label="Email"
  value={email}
  onChangeText={setEmail}
  keyboardType="email-address"
  autoComplete="email"
  error={isValid(email) ? undefined : 'Enter a full email address.'}
/>
<TextField label="Password" value={pw} onChangeText={setPw} secureTextEntry />
```

| Prop                           | Values                                                                  | Default |
| ------------------------------ | ----------------------------------------------------------------------- | ------- |
| `label`                        | Visible label; also the accessible name                                 | —       |
| `value` / `onChangeText`       | Controlled text                                                         | —       |
| `helperText` / `error`         | Hint below; an error replaces it, turns the border red and is announced | —       |
| `leftIcon` / `rightIcon`       | Any icon element                                                        | —       |
| `clearButton`                  | iOS clear (×) button while typing                                       | `true`  |
| `secureTextEntry`              | Password mode with a show/hide button                                   | `false` |
| `disabled`                     | Not editable; text stays readable                                       | `false` |
| `ref`, other `TextInput` props | Passed through (`keyboardType`, `autoComplete`, `multiline`…)           | —       |

#### Card

```tsx
<Card
  title="Studio headphones"
  subtitle="Wireless · 40h battery"
  media={<Image source={photo} style={{ height: 150 }} />}
  footer={<Button size="sm">Add to bag</Button>}
>
  <Badge tone="success">New</Badge>
</Card>

<Card title="Order #1042" subtitle="2 items · $48.00" onPress={openOrder} />  {/* pressable */}
```

| Prop                          | Values                                                                     | Default    |
| ----------------------------- | -------------------------------------------------------------------------- | ---------- |
| `variant`                     | `elevated` (shadow in light, border in dark) `outlined` `filled`           | `elevated` |
| `title` / `subtitle`          | Header text                                                                | —          |
| `media`                       | Edge-to-edge content at the top, e.g. an image                             | —          |
| `footer`                      | Actions at the bottom; stays outside the pressable area                    | —          |
| `onPress`                     | Makes the content pressable (spring + haptic, a button for screen readers) | —          |
| `accessibilityLabel` / `Hint` | Name defaults to the card's visible text                                   | —          |

#### Checkbox

```tsx
<Checkbox checked={agree} onCheckedChange={setAgree} label="I accept the terms" />
<Checkbox checked={someSelected ? 'indeterminate' : allSelected} onCheckedChange={toggleAll} accessibilityLabel="Select all rows" />
```

`checked` is `true`, `false` or `'indeterminate'`; also `label`, `description`, `disabled`, `haptics`. Space toggles on web.

#### Select, Menu and Popover

```tsx
<Select label="Country" options={countries} value={country} onValueChange={setCountry} />
<Select multiple label="Call types" options={types} value={selected} onValueChange={setSelected} />
<Select variant="compact" accessibilityLabel="Rows per page" options={sizes} value={25} onValueChange={setSize} />

<Menu
  accessibilityLabel="Contact actions"
  trigger={(props) => <Button {...props}>Actions</Button>}
  items={[{ key: 'edit', label: 'Edit', icon: <PencilSimple /> }, 'separator', { key: 'delete', label: 'Delete', destructive: true, onSelect: remove }]}
/>
```

iOS-style pop-up menus anchored to their trigger: checkmarks, destructive items, icons, separators, flip above when there's no room. Web keyboard: arrows, Home/End, Enter/Space, Escape/Tab, focus returns to the trigger. `Popover` is the anchored panel underneath, usable on its own.

#### BottomSheet

```tsx
<BottomSheet
  visible={open}
  onClose={() => setOpen(false)}
  title="Choose office"
  detents={['medium', 'large']}
  footer={
    <Button fullWidth onPress={save}>
      Done
    </Button>
  }
>
  <OfficeList />
</BottomSheet>
```

An iOS-style sheet that rests at `content`, `medium` or `large` heights. Drag the grabber or header between them (or tap the grabber), swipe down to close; a backdrop tap, the close button, Escape and Android back close it too. Set `dismissible={false}` for choices that need an answer. On screens 600pt and wider it becomes a centred dialog (`adaptive={false}` keeps the sheet). Focus stays inside while open and returns to the trigger (web); it fades under Reduce Motion. Pass `bottomInset` from `react-native-safe-area-context` to clear the home indicator.

#### Skeleton

```tsx
<Skeleton circle height={40} />            {/* avatar */}
<Skeleton width="60%" height={16} />       {/* a line of text */}
<SkeletonText lines={3} />                 {/* a paragraph */}
```

Pulses gently (still under Reduce Motion) and is hidden from screen readers; mark the loading region with `aria-busy`.

#### Table

A reusable data table: contacts, call logs, users, products. Logic by [TanStack Table](https://tanstack.com/table) (headless); all UI, iOS feel and accessibility are PocketUI.

```tsx
const columns: TableColumn<Contact>[] = [
  { id: 'name', header: 'Name', accessor: 'name', sortable: true, width: 200, mobile: 'title' },
  { id: 'email', header: 'Email', accessor: 'email', mobile: 'subtitle' },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    sortable: true,
    mobile: 'badge',
    filter: { type: 'select', options: statusOptions },
    cell: (row) => <Badge tone={tones[row.status]}>{labels[row.status]}</Badge>,
  },
  {
    id: 'calls',
    header: 'Calls',
    accessor: 'calls',
    align: 'end',
    filter: { type: 'numberRange' },
  },
];

<Table
  title="Contacts"
  accessibilityLabel="Contacts"
  data={contacts}
  columns={columns} // keep stable: module scope or useMemo
  getRowId={(c) => c.id}
  selectable
  bulkActions={({ ids, clear }) => <Button onPress={() => remove(ids).then(clear)}>Delete</Button>}
  onRowPress={(c) => open(c.id)}
  renderExpanded={(c) => <Notes contact={c} />}
/>;
```

**Server data:** `mode="server"`, pass the current page as `data` plus `totalRows`, and fetch in `onQueryChange({ sort, filters, search, pageIndex, pageSize })` (called on mount and on every change; search is debounced).

| Column option                                | What it does                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| `header`, `accessor`                         | Header text; a row key or `(row) => value` used to sort, filter and search |
| `cell`                                       | Custom content; receives `{ layout: 'table' \| 'card' }` to adapt          |
| `sortable`, `sortFn`                         | Sort by pressing the header; optional custom comparator                    |
| `filter`                                     | `text`, `select` (multi) or `numberRange`, shown in the Filters panel      |
| `width`, `minWidth`, `maxWidth`, `resizable` | Widths in pt; drag or arrow-key resizing on web                            |
| `align`                                      | `start`, `center`, `end`                                                   |
| `mobile`                                     | `title`, `subtitle`, `badge`, `meta` or `hidden` in the phone card layout  |

Also: pagination (rows per page, "1–25 of 312"), sticky header and first column, loading skeletons, empty / no-results / error states, `density` and `striped`, real table semantics with `aria-sort`, and sort / page / selection changes announced to screen readers. Below 600pt wide, rows become cards with "Load more".

Build your own components on the same tokens with `useTheme()`:

```tsx
import { Text, View } from 'react-native';
import { ThemeProvider, useTheme } from './src'; // the package entry point once published

function Card() {
  const theme = useTheme();
  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radii.md,
        padding: theme.spacing.lg,
      }}
    >
      <Text style={{ color: theme.colors.text, fontSize: theme.typography.sizes.lg }}>
        Hello from PocketUI
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider /* scheme="dark" to force a theme; defaults to the device setting */>
      <Card />
    </ThemeProvider>
  );
}
```

### Regenerate the screenshots

```bash
npm run screenshots   # macOS + Google Chrome; writes docs/screenshots/*.png
```

The script builds the static Storybook, captures each view with headless Chrome and frames it in a macOS browser window (`scripts/screenshots/frame.html`).

## Project structure

```
src/
  components/       # one folder per component: Component.tsx, .stories.tsx, .test.tsx, index.ts
  theme/            # tokens, light/dark themes, ThemeProvider + useTheme
  hooks/            # shared hooks (e.g. keyboard-only focus rings)
  platform/         # native vs web implementations (haptics, blur)
  index.ts          # public exports
.storybook/         # Storybook config
.github/workflows/  # CI and deploy pipelines
scripts/            # component generator, screenshot capture
docs/screenshots/   # README images
```

## Getting started

Requires Node.js 24 (see `.nvmrc`).

```bash
npm install
npm run storybook    # Storybook at http://localhost:6006
npm run build-storybook  # static build in storybook-static/
npm run web          # run the Expo app in the browser
npm test             # Jest + React Native Testing Library
npm run test:stories # every story in headless Chromium, a11y checked, light + dark
npm run lint         # ESLint
npm run typecheck    # TypeScript, no emit
npm run format       # Prettier
npm run screenshots  # regenerate README screenshots
npm run new:component <Name>  # scaffold a new component
```

## Adding a component

The daily routine for a new component:

```bash
git switch main && git pull
git switch -c feat/card
npm run new:component Card     # creates src/components/Card/ with component, story, test and index;
                               # exports it from src/index.ts and adds a CHANGELOG line
npm run storybook              # build it out with live reload
npm test && npm run test:stories
git push -u origin feat/card   # open a PR: the template has the definition-of-done checklist
```

CI must pass before the PR can merge, Netlify posts a Deploy Preview, and merging deploys the live site.

## Continuous integration

Every pull request runs four GitHub Actions checks in parallel; all must pass before merging:

| Check           | What it does                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| **Quality**     | ESLint, TypeScript (`tsc --noEmit`), Prettier                                                        |
| **Unit tests**  | Jest + React Native Testing Library                                                                  |
| **Story tests** | Renders every story in headless Chromium and fails on any accessibility violation, in light and dark |
| **Storybook**   | Builds the static Storybook and attaches it to the run                                               |

First run of the story tests locally: `npx playwright install chromium`.

## Roadmap

1. Repo foundation — TypeScript, linting, theme tokens ✅
2. Storybook with docs, viewport, a11y and theme switcher ✅
3. Button — the first component ✅
4. CI on every pull request ✅
5. Automatic deployment to Netlify ✅
6. Component generator and daily workflow ✅

## Licence

[MIT](./LICENSE) © Divyesh Jethwa

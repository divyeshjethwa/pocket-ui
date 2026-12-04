# Changelog

All notable changes to PocketUI are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- **BottomSheet**: iOS-style sheet with `content`, `medium` and `large` detents; drag (with flick speed) between them, tap the grabber to switch, swipe down to close; backdrop tap, close button, Escape, Android back and the VoiceOver escape gesture close it unless `dismissible={false}`; pinned `footer`; content scrolls when taller than the sheet; moves up with the keyboard on iOS; centred dialog on screens 600pt and wider (`adaptive`); focus trapped and returned on web; light haptic on detent change; fade under Reduce Motion.
- `scrim` colour role (dims the screen behind sheets) and `aria-level` in `webAria`.
- PocketUI site icon (lime "P" on midnight): SVG favicon with a 32px PNG fallback and a 180px Apple touch icon, replacing Storybook's icon. Browser tabs read "… ⋅ PocketUI" instead of "… ⋅ Storybook".
- **Table** component built on TanStack Table v9 (headless): typed columns (`header`, `accessor`, `cell`, `sortable`, `sortFn`, `filter`, `width`, `align`, `mobile`); sorting (Shift for multi-sort on web), debounced search, text / select / number-range filters with chips; pagination with rows per page; client or server mode (`onQueryChange`, `totalRows`); row selection with a bulk-action bar; row press and expandable rows; drag and keyboard column resizing; sticky header and first column (web); loading skeletons and empty / no-results / error states; density and striping; phone card layout below 600pt with "Load more"; table semantics, `aria-sort`, announced changes.
- TextField `labelHidden` prop; `webStyle` and `visuallyHidden` platform helpers.
- **Skeleton** and **SkeletonText**: loading placeholders (block, circle, paragraph) with a synced pulse that stops under Reduce Motion; hidden from screen readers.
- **Popover**: anchored floating panel (opens below, flips above, stays on screen), spring scale-in (fade under Reduce Motion), closes on outside tap, Escape or back; named dialog on web.
- **Menu**: iOS-style pop-up menu with separators, checkmarks (`single` / `multiple` selection), destructive items, icons and disabled items; ARIA menu keyboard pattern on web with focus return; haptic on choose.
- **Select**: single or multiple choice on top of Menu; `field` (label, helper, error) and `compact` (pill) variants; iOS up-and-down chevron; name includes the current value.
- Button: `hasPopup` and `expanded` props for menu triggers.
- `webAria` helper for ARIA attributes react-native-web supports but React Native's types don't list; `popover` shadow token.
- **Checkbox** component: checked, unchecked and indeterminate (`aria-checked="mixed"`); spring pop on check (off under Reduce Motion); optional `label` row with `description`; haptic; Space toggles on web with a keyboard-only focus ring.
- **Card** component: `elevated` (soft shadow in light, border in dark), `outlined` and `filled` variants; `title`, `subtitle`, edge-to-edge `media`, body and `footer`; `onPress` makes the content pressable with a gentler spring (0.98) and haptic, while footer actions stay outside it (no nested buttons); keyboard focus ring; accessible name defaults to the visible text (WCAG 2.5.3).
- `usePressFeedback` accepts a `pressScale` override.
- **TextField** component: iOS filled style with a label above, helper and error text below (errors announced, `aria-invalid`), clear (×) button while typing, password mode with show/hide, icons, multiline, disabled (still readable), `ref` to the input, and every TextInput prop passed through.
- `fieldFill` colour role.
- **Switch** component: iOS proportions (51×31pt) with a spring-animated thumb, light haptic, Reduce Motion fade, Settings-style rows (`label`, `description`), `stateLabels` (iOS On/Off Labels), `disabled`; keyboard support on web (Space and Enter) with a keyboard-only focus ring.
- `controlTrack`, `controlThumb` colour roles and `shadows` tokens.
- **Badge** component: `neutral`, `primary`, `success`, `warning` and `danger` tones; `tinted` and `solid` appearances; `sm` and `md` sizes; counts with a `max` cap ("99+"), dots, optional icon, and screen-reader labels for counts and dots.
- `success`, `warning` and `neutral` colour roles, plus tinted variants of every status colour; all text pairs meet WCAG AA in light and dark.
- `usePressFeedback` hook: the spring press, haptic and Reduce Motion behaviour shared by pressable components (Button now uses it).
- `xxs` (11pt) font size, matching iOS Caption 2.
- Component generator: `npm run new:component <Name>` scaffolds the component, story, test and index, exports it and notes it here.
- Pull request template with the definition-of-done checklist.
- GitHub Actions CI on every pull request and push to `main`: quality (lint, typecheck, Prettier), unit tests, story tests and Storybook build.
- Story tests (`npm run test:stories`): every story rendered in headless Chromium with axe accessibility checks, in light and dark, via `@storybook/addon-vitest`.
- CI badge in the README.
- Live Storybook at https://pocketui.netlify.app/ with link-preview meta tags (title, description, image).
- Netlify deployment config (`netlify.toml`): build command, publish folder, security headers, long-term caching for hashed assets, and skipped builds for docs-only changes.
- **Button** component: `primary`, `secondary` (iOS tinted), `ghost`, `destructive` and `glass` variants; `sm`, `md` and `lg` sizes; `loading`, `disabled`, `leftIcon`, `rightIcon`, `fullWidth` and `haptics` props.
- iOS-style press feedback: Reanimated spring scale and dim, light haptic tap, Reduce Motion support.
- Keyboard-only focus ring on web (`useFocusVisible`).
- Platform wrappers for haptics and blur, with web fallbacks.
- Jest + React Native Testing Library setup (`npm test`).
- Phosphor icons in stories.

### Fixed

- More space between the Welcome page's hero card and "What this is".
- Disabled Buttons now look disabled. The press animation's opacity was overriding the disabled dimming, so they rendered at full strength.

### Changed

- Body text uses the system font (SF Pro on Apple devices, Roboto on Android); type scale aligned to iOS (17pt body).
- Danger colour darkened to `#D92D4F` to meet WCAG AA contrast with white text.

## 0.1.0 — Foundation

### Added

- Expo SDK 58 TypeScript project with ESLint, Prettier and strict type checking.
- Electric Midnight design tokens with light and dark themes.
- Storybook with docs, viewport, accessibility checks, theme switcher and a Welcome page.
- macOS-framed README screenshots (`npm run screenshots`).

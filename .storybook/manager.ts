import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'PocketUI',
    brandUrl: 'https://github.com/divyeshjethwa/pocket-ui',
    brandTarget: '_blank',
    colorPrimary: '#C6F432',
    colorSecondary: '#5B5BF7',
    appBg: '#0B0B14',
    appContentBg: '#15152A',
    appPreviewBg: '#F7F7FB',
    appBorderColor: '#22223D',
    appBorderRadius: 12,
    barBg: '#15152A',
    textColor: '#EDEDF7',
    fontBase: '"Inter", system-ui, sans-serif',
    fontCode: 'ui-monospace, "SF Mono", Menlo, monospace',
  }),
});

// Storybook hard-codes "Storybook" into the browser tab title ("Button - Docs ⋅ Storybook").
// Rewrite every title it sets so the tab reads "… ⋅ PocketUI".
const titleDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
if (titleDescriptor?.get && titleDescriptor.set) {
  const { get, set } = titleDescriptor;
  // The loading title is "<package> - Storybook"; once a page is open it's "<page> ⋅ Storybook".
  const brand = (title: string) =>
    / - Storybook$/.test(title) ? 'PocketUI' : title.replace(/\bStorybook$/, 'PocketUI');
  Object.defineProperty(document, 'title', {
    configurable: true,
    get: () => get.call(document) as string,
    set: (title: string) => set.call(document, brand(title)),
  });
  document.title = get.call(document) as string;
}

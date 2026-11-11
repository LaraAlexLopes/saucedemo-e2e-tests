import { test as base, type Fixtures, type PlaywrightTestArgs, type PlaywrightTestOptions } from '@playwright/test';

import { createApp, type App } from './app';

type AppFixtures = { app: App } & Omit<App, 'pages'>;

const ACTION_NAMES = Object.keys(createApp(undefined as never, undefined as never, '')).filter(
  (name): name is keyof Omit<App, 'pages'> => name !== 'pages',
);

const exposed = Object.fromEntries(
  ACTION_NAMES.map(name => [
    name,
    async ({ app }: { app: App }, use: (value: unknown) => Promise<void>) => use(app[name]),
  ]),
);

export const test = base.extend<AppFixtures>({
  app: async ({ page, context, baseURL }, use) => {
    await use(createApp(page, context, baseURL ?? 'https://www.saucedemo.com'));
  },
  ...(exposed as Fixtures<AppFixtures, object, PlaywrightTestArgs & PlaywrightTestOptions>),
});

export { expect } from '@playwright/test';

import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

const functional = { testIgnore: /visual\.spec\.ts/ };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Local: 2 navegadores em paralelo (máquina com 8 GB de RAM). Ajuste com PW_WORKERS=n.
  workers: process.env.CI ? 4 : Number(process.env.PW_WORKERS ?? 2),
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  reporter: process.env.CI
    ? [['list'], ['blob', { outputDir: 'reports/blob' }]]
    : [
        ['list'],
        ['html', { outputFolder: 'reports/html', open: 'never' }],
        ['junit', { outputFile: 'reports/junit.xml' }],
      ],
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, ...functional },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, ...functional },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, ...functional },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grep: /@smoke/, ...functional },
    { name: 'visual', use: { ...devices['Desktop Chrome'] }, testMatch: /visual\.spec\.ts/ },
  ],
});

import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import environmentManager from './config/environment';
import { TIMEOUTS } from './utils/constants';

const testDir = defineBddConfig({
  importTestFrom: './fixtures/base.fixture.ts',
  paths: ['./features'],
  require: ['./step-definitions/**/*.ts'],
});

export default defineConfig({
  testDir,
  globalSetup: './config/global-setup.ts',
  timeout: TIMEOUTS.EXTRA_LONG,
  expect: { timeout: TIMEOUTS.LONG },
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 3,
  reporter: [
    ['html', { open: 'on' }],
    ['json', { outputFile: 'reports/playwright-report.json' }],
    ['allure-playwright']
  ],
  use: {
    actionTimeout: TIMEOUTS.MEDIUM,
    navigationTimeout: TIMEOUTS.LONG,
    trace: 'on-first-retry',
    baseURL: environmentManager.get('BASE_URL'),
    headless: false,
    screenshot: 'on',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop chrome'] },
      grep: /@desktop|^((?!@iphone)(?!@android).)*$/,
    },
    {
      name: 'Samsung Galaxy S22',
      use: {
        viewport: {
          width: 360,
          height: 780
        },
        deviceScaleFactor: 2.625,
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-S901B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36'
      },
      grep: /@android/,
    },
    {
      name: 'iPhone 13 (Safari)',
      use: {
        ...devices['iPhone 13']
      },
      grep: /@iphone|^((?!@android)(?!@desktop).)*$/,
    }
  ],
});
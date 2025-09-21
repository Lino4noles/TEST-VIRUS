import { defineConfig } from '@playwright/test';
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
  grepInvert: /@iphone|@android/,
  globalSetup: './config/global-setup.ts',
  timeout: TIMEOUTS.LONG,
  expect: { timeout: TIMEOUTS.LONG },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 3,
  reporter: [
    ['html', { open: 'on' }],
    ['json', { outputFile: 'reports/playwright-report.json' }],
    ['allure-playwright']
  ],
  use: {
    actionTimeout: TIMEOUTS.LONG,
    navigationTimeout: TIMEOUTS.LONG,
    trace: 'on-first-retry',
    baseURL: environmentManager.get('BASE_URL'),
    headless: false,
    screenshot: 'on',
  },
  // No projects section - BrowserStack handles browser configuration
  // The browser, OS, and other settings come from browserstack.yml
});
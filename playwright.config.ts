import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a production build that also contains the
 * test-only fixture pages (ABORA_FIXTURES=1, output in dist-test/), served by a
 * small server that behaves like GitHub Pages.
 */
const useSystemChrome = !!process.env['PW_CHROME_CHANNEL'];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4322',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'ABORA_FIXTURES=1 npx astro build --outDir dist-test && cp tests/fixtures/*.mp3 dist-test/audio/ && node tests/e2e/static-server.mjs dist-test 4322',
    url: 'http://localhost:4322/ar/',
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], ...(useSystemChrome ? { channel: 'chrome' } : {}) },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], ...(useSystemChrome ? { channel: 'chrome' } : {}) },
    },
  ],
});

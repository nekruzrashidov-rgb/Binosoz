// Browser checks of the public site, served as static files (frontend/tools/serve-web.mjs) — no API needed:
// without an API the site must show its honest empty states. Run: cd frontend/tools/e2e && npm ci && npx playwright install chromium && npm test
const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.PW_PORT) || 5510;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // The site picks its language from navigator.language; CI browsers are en-US, the tests expect Russian.
  // PW_CHROMIUM_PATH — a local Chromium when Playwright's own build is not installed (CI does not set it).
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', locale: 'ru-RU', ...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}) },
  webServer: {
    command: `node ../serve-web.mjs ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 5'], viewport: { width: 375, height: 812 } } },
  ],
});

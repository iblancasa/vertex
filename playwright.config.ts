import { defineConfig, devices } from '@playwright/test';

const PORT = 4322;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npm run build && npx astro preview --ignore-lock --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Los demás navegadores ejecutan solo las pruebas funcionales y de layout.
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, grepInvert: /@a11y/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, grepInvert: /@a11y/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] }, grepInvert: /@a11y/ },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grepInvert: /@a11y/ },
  ],
});

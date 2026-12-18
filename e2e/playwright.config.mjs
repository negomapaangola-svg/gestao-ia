import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  retries: 0,
  timeout: 60000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'relatorio' }]],
  outputDir: 'resultados',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    timezoneId: 'Africa/Luanda',
    locale: 'pt-AO',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'telemovel', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'npm run start -- -H 127.0.0.1 -p 3000',
    cwd: '..',
    url: 'http://127.0.0.1:3000/login',
    timeout: 90000,
    reuseExistingServer: false,
  },
});

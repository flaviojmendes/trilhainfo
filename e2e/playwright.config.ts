import { defineConfig } from '@playwright/test';

/** Runs only in CI (see .github/workflows/ci.yml), where Playwright is installed inside e2e/. */
export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.ts',
  timeout: 60000,
  retries: 1,
  workers: 2,
  fullyParallel: true,
  reporter: [['list'], ['github']],
  use: { baseURL: 'http://localhost:4173', locale: 'pt-BR' },
  webServer: {
    command: 'node_modules/.bin/vite --port 4173 --strictPort',
    cwd: '..',
    url: 'http://localhost:4173',
    timeout: 120000,
  },
});

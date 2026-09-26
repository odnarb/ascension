import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const fixtureRoot =
  process.env.TRACKER_E2E_ROOT ||
  path.join(tmpdir(), `ascension-tracker-e2e-${randomUUID()}`);
// Workers reload configuration in their own processes; share the one fixture
// assigned by the runner instead of giving each worker a different directory.
process.env.TRACKER_E2E_ROOT = fixtureRoot;

export default defineConfig({
  testDir: 'tests/tracker-e2e',
  outputDir: 'test-results/tracker-e2e',
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  globalTeardown: 'tests/tracker-e2e/teardown.ts',
  metadata: { trackerDocsRoot: fixtureRoot },
  use: {
    baseURL: 'http://127.0.0.1:5175',
    viewport: { width: 1440, height: 1000 },
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `"${process.execPath}" tests/tracker-e2e/server.mjs`,
    cwd: projectRoot,
    env: { TRACKER_DOCS_ROOT: fixtureRoot, TRACKER_PORT: '5175' },
    url: 'http://127.0.0.1:5175/api/tracker',
    reuseExistingServer: false,
    timeout: 30000,
  },
  reporter: 'list',
});

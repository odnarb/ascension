import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/medium/tracker-api.test.ts'],
    testTimeout: 10000,
  },
});

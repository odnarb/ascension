import { defineConfig } from 'vitest/config';
export default defineConfig({
  // The game and project tracker run together with different dependency graphs.
  cacheDir: 'node_modules/.vite-game',
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  build: {
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } },
    chunkSizeWarningLimit: 1600,
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});

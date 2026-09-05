import { defineConfig } from 'vitest/config';
export default defineConfig({
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  build: {
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } },
    chunkSizeWarningLimit: 1600,
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});

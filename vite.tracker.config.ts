import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { createTrackerHandler } from './tools/tracker/server';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('./tracker', import.meta.url)),
  publicDir: fileURLToPath(new URL('./public', import.meta.url)),
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
  preview: { host: '127.0.0.1', port: 5174, strictPort: true },
  build: {
    outDir: fileURLToPath(new URL('./dist-tracker', import.meta.url)),
    emptyOutDir: true,
  },
  plugins: [
    {
      name: 'ascension-markdown-tracker',
      configureServer(server) {
        server.middlewares.use(createTrackerHandler(projectRoot));
      },
      configurePreviewServer(server) {
        server.middlewares.use(createTrackerHandler(projectRoot));
      },
    },
  ],
});

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { createTrackerHandler } from './tools/tracker/server';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
// Tests supply a temporary project root containing docs/. The ordinary tracker
// continues to read the current repository and bind only to localhost.
const docsRoot = process.env.TRACKER_DOCS_ROOT || projectRoot;
const trackerPort = Number(process.env.TRACKER_PORT || 5174);

export default defineConfig({
  cacheDir: fileURLToPath(
    new URL('./node_modules/.vite-tracker', import.meta.url),
  ),
  root: fileURLToPath(new URL('./tracker', import.meta.url)),
  publicDir: fileURLToPath(new URL('./tracker/public', import.meta.url)),
  server: { host: '127.0.0.1', port: trackerPort, strictPort: true },
  preview: { host: '127.0.0.1', port: trackerPort, strictPort: true },
  build: {
    outDir: fileURLToPath(new URL('./dist-tracker', import.meta.url)),
    emptyOutDir: true,
  },
  plugins: [
    {
      name: 'ascension-markdown-tracker',
      configureServer(server) {
        server.middlewares.use(createTrackerHandler(docsRoot));
      },
      configurePreviewServer(server) {
        server.middlewares.use(createTrackerHandler(docsRoot));
      },
    },
  ],
});

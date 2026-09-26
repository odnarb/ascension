import { cp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { createServer } from 'vite';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const fixtureRoot = path.resolve(process.env.TRACKER_DOCS_ROOT || '');
const temporaryRoot = await realpath(tmpdir());
if (
  path.dirname(fixtureRoot).toLowerCase() !== temporaryRoot.toLowerCase() ||
  !/^ascension-tracker-e2e-[a-f\d-]{36}$/.test(path.basename(fixtureRoot))
) {
  throw new Error('Tracker E2E requires its uniquely named temporary project.');
}
await mkdir(fixtureRoot);
await cp(path.join(projectRoot, 'docs'), path.join(fixtureRoot, 'docs'), {
  recursive: true,
  dereference: false,
});
await writeFile(
  path.join(fixtureRoot, 'docs/project-tracker/actions.md'),
  '# Isolated browser-test actions\n\n| ID | Recorded at (UTC) | Target | Action | Value | Note | Actor | Origin | Source |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n',
);
const server = await createServer({
  configFile: path.join(projectRoot, 'vite.tracker.config.ts'),
});
await server.listen();
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await server.close();
  let resolvedFixture;
  try {
    resolvedFixture = await realpath(fixtureRoot);
  } catch (error) {
    if (error?.code === 'ENOENT') process.exit(0);
    throw error;
  }
  if (
    path.dirname(resolvedFixture).toLowerCase() ===
      temporaryRoot.toLowerCase() &&
    /^ascension-tracker-e2e-[a-f\d-]{36}$/.test(path.basename(resolvedFixture))
  ) {
    await rm(resolvedFixture, { recursive: true });
  }
  process.exit(0);
}
process.on('SIGINT', close);
process.on('SIGTERM', close);

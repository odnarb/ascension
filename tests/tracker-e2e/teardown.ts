import { lstat, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { FullConfig } from '@playwright/test';

export default async function removeFixture(config: FullConfig): Promise<void> {
  const root = path.resolve(String(config.metadata.trackerDocsRoot));
  const temporaryRoot = await realpath(tmpdir());
  if (
    path.dirname(root).toLowerCase() !== temporaryRoot.toLowerCase() ||
    !/^ascension-tracker-e2e-[a-f\d-]{36}$/.test(path.basename(root))
  ) {
    throw new Error(
      'Refusing to remove a directory outside this run’s temporary fixture.',
    );
  }
  try {
    if ((await lstat(root)).isSymbolicLink()) {
      throw new Error('Refusing to remove a linked tracker fixture.');
    }
    const resolved = await realpath(root);
    if (resolved.toLowerCase() !== root.toLowerCase()) {
      throw new Error('Tracker fixture resolved to an unexpected directory.');
    }
    await rm(resolved, { recursive: true });
  } catch (error) {
    if (
      !(error instanceof Error && 'code' in error && error.code === 'ENOENT')
    ) {
      throw error;
    }
  }
}

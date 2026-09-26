import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export async function createTrackerFixture(): Promise<string> {
  const fixtureRoot = await mkdtemp(
    path.join(os.tmpdir(), 'ascension-tracker-test-'),
  );
  async function fixture(relative: string, text: string): Promise<void> {
    await mkdir(path.dirname(path.join(fixtureRoot, relative)), {
      recursive: true,
    });
    await writeFile(path.join(fixtureRoot, relative), text, 'utf8');
  }
  await fixture(
    'docs/backlog/epics/e01-persistence.md',
    `# E01: Persistence and migration safety

**Status:** Historical summary says ready.

Keep player stories through upgrades.

## Implementation tickets

| Ticket | Status |
| --- | --- |
| [T001: Freeze migration fixtures](../tickets/t001-migration.md) | Ready |
`,
  );
  await fixture(
    'docs/backlog/epics/e03-trade.md',
    '# E03: Trading and consumables\n\nTrade safely.\n',
  );
  await fixture(
    'docs/backlog/tickets/t001-migration.md',
    `# T001: Freeze migration fixtures

- **Epic:** [E01: Persistence](../epics/e01-persistence.md)
- **Status:** Complete — bounded local slice; later migrations deferred
- **Dependencies:** None
- **Decision/evidence gates:** Authentic legacy samples.

## Current boundary

The local migration is complete. Later formats remain open.

## Acceptance criteria

- [x] Retain local save.
- [ ] Recover old formats.
`,
  );
  await fixture(
    'docs/backlog/tickets/t012-trade.md',
    `# T012: Quantity trade dialogs

- **Epic:** [E03: Trading](../epics/e03-trade.md)
- **Status:** Blocked — decision/evidence
- **Dependencies:** [T001](t001-migration.md), [T001](t001-migration.md)
- **Decision/evidence gates:** B05

## Implementation scope

Keep stable focus during trades.
`,
  );
  await fixture(
    'docs/open-decisions.md',
    '# Open decisions\n\nB05 and B06 remain open.\n',
  );
  await fixture(
    'docs/items-and-equipment.md',
    '# Items\n\nBroken gear stays equipped provisionally.\n',
  );
  await fixture('docs/mechanics-playtest.md', '# Human playtest\n\nPending.\n');
  await fixture(
    'docs/reviews/u010-review-round-2.md',
    '# U010 mechanics critique — round 2\n\n**Round 2: 9.1/10 overall, exact weighted sum 9.070; map arrangement:\n8.8/10.**\n',
  );
  await fixture(
    'docs/project-tracker/catalog.md',
    // Keep regression scenarios stable as the live project closes follow-ups.
    await readFile(
      new URL('./fixtures/tracker-catalog.md', import.meta.url),
      'utf8',
    ),
  );
  return fixtureRoot;
}

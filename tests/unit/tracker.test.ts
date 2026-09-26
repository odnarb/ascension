import {
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { vi } from 'vitest';
import * as fileOperations from 'node:fs/promises';
import {
  appendAction,
  classifyStatus,
  loadCatalog,
  parseLedger,
  readTrackerDocument,
} from '../../tools/tracker/server';
import { createTrackerFixture } from '../tracker-fixtures';

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs/promises')>();
  return { ...actual, rename: vi.fn(actual.rename) };
});

let fixtureRoot: string;
beforeEach(async () => {
  fixtureRoot = await createTrackerFixture();
});
afterEach(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});

describe('tracker catalog — unit, local filesystem only', () => {
  it('uses individual ticket status, preserves bounded scope and never calculates a completion percentage', async () => {
    const catalog = await loadCatalog(fixtureRoot);
    expect(catalog.categories).toHaveLength(2);
    expect(catalog.tickets).toHaveLength(2);
    expect(catalog.categories[0].counts).toEqual({
      complete: 1,
      staged: 0,
      partial: 0,
      ready: 0,
      queued: 0,
      blocked: 0,
      unknown: 0,
    });
    expect(catalog.categories[0].sourceWarnings).toHaveLength(1);
    expect(catalog.categories[0].sourceWarnings[0]).toContain(
      'epic summary says “Ready”',
    );
    expect(catalog.tickets[0]).toMatchObject({
      id: 'T001',
      statusClass: 'complete',
      status: 'Complete — bounded local slice; later migrations deferred',
      scope: 'The local migration is complete. Later formats remain open.',
      acceptance: [
        { checked: true, text: 'Retain local save.' },
        { checked: false, text: 'Recover old formats.' },
      ],
    });
    expect(catalog.tickets[1].dependencies).toEqual(['T001']);
    expect(catalog.tickets[1].scope).toBe('Keep stable focus during trades.');
    expect(catalog.review).toMatchObject({
      score: 9.1,
      mapScore: 8.8,
      humanTesting: 'pending',
    });
    expect(
      catalog.followups
        .filter((entry) => entry.requiresHuman)
        .map((entry) => entry.id),
    ).toEqual(['F04']);
    expect(JSON.stringify(catalog)).not.toContain('completionPercent');
  });

  it('only classifies explicit status prefixes and exposes unknown status honestly', () => {
    expect(classifyStatus('Staged — first pass')).toBe('staged');
    expect(classifyStatus('Partial — one shop')).toBe('partial');
    expect(classifyStatus('Ready')).toBe('ready');
    expect(classifyStatus('Queued — T001')).toBe('queued');
    expect(classifyStatus('Not complete')).toBe('unknown');
  });

  it('reads a map-only candidate review without losing its displayed score', async () => {
    await writeFile(
      path.join(fixtureRoot, 'docs/reviews/u010-review-round-2.md'),
      '# Compact-map review\n\n**Candidate 1: 9.1/10 for the compact alpha map; exact weighted score 9.14.**\n',
    );
    expect((await loadCatalog(fixtureRoot)).review).toMatchObject({
      score: 9.1,
      mapScore: 9.1,
    });
  });

  it('reads plain-language ticket headings without losing blockers, prerequisites or completed checks', async () => {
    const ticketPath = path.join(
      fixtureRoot,
      'docs/backlog/tickets/t012-trade.md',
    );
    await writeFile(
      ticketPath,
      `# T012: Choose how much to buy or sell

- **Epic:** [E03: Trading](../epics/e03-trade.md)
- **Status:** Blocked — waiting for a shop decision
- **Needs first:** [T001](t001-migration.md)
- **Waiting on:** Decide what happens when a shop runs out of stock.

## What works today

Buying one item at a time works.

## What to do

Let the player choose a quantity before paying.

## Done when

- [x] Keep the selected item focused.
- [ ] Show the total price before purchase.

## How to check it

Try a purchase in the browser.
`,
    );
    const ticket = (await loadCatalog(fixtureRoot)).tickets.find(
      (entry) => entry.id === 'T012',
    );
    expect(ticket).toMatchObject({
      statusClass: 'blocked',
      scopeHeading: 'What to do',
      scope: 'Let the player choose a quantity before paying.',
      currentState: 'Buying one item at a time works.',
      dependencies: ['T001'],
      gates: 'Decide what happens when a shop runs out of stock.',
      acceptance: [
        { checked: true, text: 'Keep the selected item focused.' },
        { checked: false, text: 'Show the total price before purchase.' },
      ],
    });
  });

  it('reads curated options from Markdown and tracks each option’s original attribution', async () => {
    const catalogPath = path.join(
      fixtureRoot,
      'docs/project-tracker/catalog.md',
    );
    const markdown = await readFile(catalogPath, 'utf8');
    await writeFile(
      catalogPath,
      markdown
        .replace('Assistant alternative', 'Original user idea')
        .replace('Remove exhausted rows', 'Hide empty rows'),
    );
    let catalog = await loadCatalog(fixtureRoot);
    expect(catalog.proposals[0].options[1].label).toBe('Hide empty rows');
    catalog = await appendAction(fixtureRoot, {
      targetId: 'B05',
      kind: 'accept-proposal',
      value: 'remove-exhausted',
      expectedRevision: catalog.revision,
    });
    expect(catalog.history[0]).toMatchObject({
      actor: 'User',
      origin: 'Original user idea',
    });
  });

  it('offers allowlisted document IDs and refuses traversal or paths as IDs', async () => {
    const catalog = await loadCatalog(fixtureRoot);
    const source = catalog.sources.find(
      (entry) => entry.path === 'docs/open-decisions.md',
    )!;
    expect(await readTrackerDocument(fixtureRoot, source.id)).toEqual({
      path: source.path,
      content: '# Open decisions\n\nB05 and B06 remain open.\n',
    });
    for (const invalid of [
      '../../package.json',
      'docs/open-decisions.md',
      'C:\\Windows\\win.ini',
      'doc-unknown',
    ]) {
      await expect(
        readTrackerDocument(fixtureRoot, invalid),
      ).rejects.toMatchObject({ status: 404 });
    }
  });

  it('rejects a symlinked documentation directory rather than reading outside the root', async () => {
    const outside = await mkdtemp(
      path.join(os.tmpdir(), 'ascension-tracker-outside-'),
    );
    try {
      await writeFile(
        path.join(outside, 'secret.md'),
        '# Not project documentation',
      );
      await symlink(
        outside,
        path.join(fixtureRoot, 'docs', 'external'),
        'junction',
      );
      await expect(loadCatalog(fixtureRoot)).rejects.toMatchObject({
        status: 403,
        code: 'UNSAFE_PATH',
      });
    } finally {
      await rm(path.join(fixtureRoot, 'docs', 'external'), {
        force: true,
        recursive: true,
      });
      await rm(outside, { force: true, recursive: true });
    }
  });
});

describe('tracker decisions — unit, isolated temporary Markdown only', () => {
  it('records dated user approval with proposal origin and round-trips pipes, entities, markup and newlines', async () => {
    const before = await loadCatalog(fixtureRoot);
    const note =
      'Keep focus | preserve &amp; literally\n<script>never execute</script> and &#10; text.';
    const catalog = await appendAction(fixtureRoot, {
      targetId: 'B05',
      kind: 'accept-proposal',
      value: 'keep-disabled',
      note,
      expectedRevision: before.revision,
    });
    expect(catalog.revision).not.toBe(before.revision);
    expect(catalog.history).toHaveLength(1);
    expect(catalog.history[0]).toMatchObject({
      targetId: 'B05',
      kind: 'accept-proposal',
      actor: 'User',
      origin: 'Assistant recommendation',
      note,
      sourcePath: 'docs/open-decisions.md',
    });
    expect(catalog.history[0].at).toMatch(/^\d{4}-\d\d-\d\dT.+Z$/);
    expect(catalog.proposals[0].state).toMatchObject({
      decision: 'accepted',
      selectedValue: 'keep-disabled',
      latestNote: note,
    });
    const markdown = await readFile(
      path.join(fixtureRoot, 'docs/project-tracker/actions.md'),
      'utf8',
    );
    expect(markdown).toContain('&#124;');
    expect(markdown).toContain('&lt;script&gt;');
    expect(parseLedger(markdown)).toEqual(catalog.history);
    expect((await loadCatalog(fixtureRoot)).history).toEqual(catalog.history);
    expect(
      (await readdir(path.join(fixtureRoot, 'docs/project-tracker'))).filter(
        (name) => name.endsWith('.tmp'),
      ),
    ).toEqual([]);
  });

  it('preserves ticket status and owning specifications when recording priorities and default confirmation', async () => {
    const ticketPath = path.join(
      fixtureRoot,
      'docs/backlog/tickets/t001-migration.md',
    );
    const specPath = path.join(fixtureRoot, 'docs/items-and-equipment.md');
    const originalTicket = await readFile(ticketPath, 'utf8');
    const originalSpec = await readFile(specPath, 'utf8');
    let catalog = await loadCatalog(fixtureRoot);
    catalog = await appendAction(fixtureRoot, {
      targetId: 'T001',
      kind: 'prioritize',
      expectedRevision: catalog.revision,
    });
    expect(catalog.tickets[0].state.priority).toBe('next');
    catalog = await appendAction(fixtureRoot, {
      targetId: 'T001',
      kind: 'defer',
      note: 'After playtesting',
      expectedRevision: catalog.revision,
    });
    expect(catalog.tickets[0].state.priority).toBe('deferred');
    catalog = await appendAction(fixtureRoot, {
      targetId: 'B06',
      kind: 'accept-proposal',
      value: 'stay-equipped',
      expectedRevision: catalog.revision,
    });
    expect(catalog.history[2].origin).toBe('Documented provisional default');
    expect(await readFile(ticketPath, 'utf8')).toBe(originalTicket);
    expect(await readFile(specPath, 'utf8')).toBe(originalSpec);
    expect(catalog.tickets[0].statusClass).toBe('complete');
  });

  it('retains the audit trail when a decision is sent back for revision', async () => {
    let catalog = await loadCatalog(fixtureRoot);
    catalog = await appendAction(fixtureRoot, {
      targetId: 'B05',
      kind: 'accept-proposal',
      value: 'remove-exhausted',
      expectedRevision: catalog.revision,
    });
    catalog = await appendAction(fixtureRoot, {
      targetId: 'B05',
      kind: 'request-revision',
      note: 'Show me the focus behavior first.',
      expectedRevision: catalog.revision,
    });
    expect(catalog.proposals[0].state).toMatchObject({
      decision: 'revision-requested',
      latestNote: 'Show me the focus behavior first.',
    });
    expect(catalog.proposals[0].state.selectedValue).toBeUndefined();
    expect(catalog.history).toHaveLength(2);
    catalog = await appendAction(fixtureRoot, {
      targetId: 'F04',
      kind: 'note',
      note: 'I will play later.',
      expectedRevision: catalog.revision,
    });
    expect(catalog.review.humanTesting).toBe('pending');
    expect(catalog.followups[3].state.latestNote).toBe('I will play later.');
  });

  it('rejects stale revisions after any source edit without mutating the ledger', async () => {
    const initial = await loadCatalog(fixtureRoot);
    await writeFile(
      path.join(fixtureRoot, 'docs/open-decisions.md'),
      '# Changed\n\nNew approved policy.',
    );
    await expect(
      appendAction(fixtureRoot, {
        targetId: 'B05',
        kind: 'accept-proposal',
        value: 'keep-disabled',
        expectedRevision: initial.revision,
      }),
    ).rejects.toMatchObject({ status: 409, code: 'REVISION_CONFLICT' });
    expect((await loadCatalog(fixtureRoot)).history).toEqual([]);
  });

  it('serializes competing writes so one revision can only be consumed once', async () => {
    const initial = await loadCatalog(fixtureRoot);
    const outcomes = await Promise.allSettled([
      appendAction(fixtureRoot, {
        targetId: 'F01',
        kind: 'prioritize',
        expectedRevision: initial.revision,
      }),
      appendAction(fixtureRoot, {
        targetId: 'F02',
        kind: 'prioritize',
        expectedRevision: initial.revision,
      }),
    ]);
    expect(
      outcomes.filter((entry) => entry.status === 'fulfilled'),
    ).toHaveLength(1);
    const failure = outcomes.find((entry) => entry.status === 'rejected');
    expect(failure?.status === 'rejected' && failure.reason).toMatchObject({
      status: 409,
    });
    expect((await loadCatalog(fixtureRoot)).history).toHaveLength(1);
  });

  it('preserves existing history and removes temporary output if atomic replacement fails', async () => {
    let catalog = await loadCatalog(fixtureRoot);
    catalog = await appendAction(fixtureRoot, {
      targetId: 'F01',
      kind: 'prioritize',
      expectedRevision: catalog.revision,
    });
    const original = await readFile(
      path.join(fixtureRoot, 'docs/project-tracker/actions.md'),
      'utf8',
    );
    const failedRename = vi
      .mocked(fileOperations.rename)
      .mockRejectedValueOnce(new Error('Simulated locked destination'));
    try {
      await expect(
        appendAction(fixtureRoot, {
          targetId: 'F02',
          kind: 'prioritize',
          expectedRevision: catalog.revision,
        }),
      ).rejects.toThrow('Simulated locked destination');
    } finally {
      failedRename.mockRestore();
    }
    expect(
      await readFile(
        path.join(fixtureRoot, 'docs/project-tracker/actions.md'),
        'utf8',
      ),
    ).toBe(original);
    expect((await loadCatalog(fixtureRoot)).revision).toBe(catalog.revision);
    expect(
      (await readdir(path.join(fixtureRoot, 'docs/project-tracker'))).some(
        (name) => name.endsWith('.tmp'),
      ),
    ).toBe(false);
  });

  it('rejects unsupported actions, options and note values without partial writes', async () => {
    const catalog = await loadCatalog(fixtureRoot);
    const invalid = [
      { targetId: 'T999', kind: 'prioritize' },
      { targetId: '../../README.md', kind: 'note', note: 'Bad' },
      { targetId: 'T001', kind: 'complete' },
      { targetId: 'T001', kind: 'accept-proposal', value: 'keep-disabled' },
      { targetId: 'B06', kind: 'accept-proposal', value: 'auto-unequip' },
      { targetId: 'B05', kind: 'accept-proposal', value: 'unknown' },
      { targetId: 'B05', kind: 'request-revision', note: '  ' },
      { targetId: 'T001', kind: 'request-revision', note: 'Explain' },
      { targetId: 'T001', kind: 'note', note: '' },
      { targetId: 'T001', kind: 'note', note: 'a'.repeat(4001) },
      { targetId: 'T001', kind: 'note', note: 'a\0b' },
      { targetId: 'T001', kind: 'defer', value: 'arbitrary' },
      { targetId: 'T001', kind: 'defer', actor: 'Assistant' },
      { targetId: 'T001', kind: 'note', note: 4 },
    ];
    for (const input of invalid) {
      await expect(
        appendAction(fixtureRoot, {
          ...input,
          expectedRevision: catalog.revision,
        }),
      ).rejects.toMatchObject({ status: 400 });
    }
    expect((await loadCatalog(fixtureRoot)).history).toEqual([]);
  });

  it('stops on damaged ledger rows instead of silently dropping history', async () => {
    await mkdir(path.join(fixtureRoot, 'docs/project-tracker'), {
      recursive: true,
    });
    await writeFile(
      path.join(fixtureRoot, 'docs/project-tracker/actions.md'),
      '# Project tracker actions\n\n| broken | incomplete |\n',
    );
    await expect(loadCatalog(fixtureRoot)).rejects.toMatchObject({
      status: 422,
      code: 'INVALID_LEDGER',
    });
    expect(() =>
      parseLedger(
        '| x | bad-date | T001 | note | | hi | User | User instruction | docs/test.md |',
      ),
    ).toThrow();
  });
});

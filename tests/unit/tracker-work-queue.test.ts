import { describe, expect, it } from 'vitest';
import { buildWorkQueue } from '../../tools/tracker/work-queue';
import type {
  TrackerCatalog,
  TrackerCategory,
  TrackerFollowup,
  TrackerTicket,
} from '../../tools/tracker/types';

function ticket(
  id: string,
  overrides: Partial<TrackerTicket> = {},
): TrackerTicket {
  return {
    id,
    title: `Work on ${id}`,
    sourceId: `doc-${id}`,
    categoryId: 'E01',
    status: 'Queued — scoped work remains',
    statusClass: 'queued',
    scope: 'A bounded implementation',
    scopeHeading: 'What to do',
    currentState: '',
    dependencies: [],
    gates: '',
    acceptance: [],
    state: { priority: 'normal', decision: 'unresolved' },
    ...overrides,
  };
}

function followup(
  id: string,
  overrides: Partial<TrackerFollowup> = {},
): TrackerFollowup {
  return {
    id,
    title: `Check ${id}`,
    sourceId: `doc-${id}`,
    description: 'An active follow-up',
    evidence: 'Evidence is still needed',
    requiresHuman: false,
    state: { priority: 'normal', decision: 'unresolved' },
    ...overrides,
  };
}

function catalog(
  tickets: TrackerTicket[],
  overrides: Partial<TrackerCatalog> = {},
): TrackerCatalog {
  const category: TrackerCategory = {
    id: 'E01',
    title: 'Saves and continuity',
    sourceId: 'doc-E01',
    description: 'Keep earned progress',
    ticketIds: tickets.map((entry) => entry.id),
    sourceWarnings: [],
    counts: {
      complete: 0,
      staged: 0,
      partial: 0,
      ready: 0,
      queued: 0,
      blocked: 0,
      unknown: 0,
    },
    state: { priority: 'normal', decision: 'unresolved' },
  };
  return {
    revision: 'fixture-revision',
    categories: [category],
    tickets,
    followups: [],
    proposals: [],
    sources: [],
    history: [],
    review: {
      id: 'U013',
      title: 'Review',
      sourceId: 'doc-review',
      score: null,
      mapScore: null,
      date: '2026-09-27',
      scope: 'Review scope',
      humanTesting: 'pending',
    },
    scopeNote: 'Individual Markdown tickets own delivery status.',
    ...overrides,
  };
}

describe('consolidated work queue — unit, pure catalog data, no network', () => {
  it('orders explicit next, normal, deferred and completed groups with natural ID ties', () => {
    const input = catalog([
      ticket('T020', {
        state: { priority: 'deferred', decision: 'unresolved' },
      }),
      ticket('T010'),
      ticket('T001', {
        statusClass: 'complete',
        status: 'Complete — local scope',
      }),
      ticket('T003'),
      ticket('T019', { state: { priority: 'next', decision: 'unresolved' } }),
    ]);
    expect(buildWorkQueue(input).map((item) => [item.id, item.group])).toEqual([
      ['T019', 'next'],
      ['T003', 'open'],
      ['T010', 'open'],
      ['T020', 'deferred'],
      ['T001', 'complete'],
    ]);
  });

  it('keeps a blocked selection in next without losing its source status or explanation', () => {
    const input = catalog([
      ticket('T002', { state: { priority: 'next', decision: 'unresolved' } }),
      ticket('T001', {
        status: 'Blocked — choose habitat distances',
        statusClass: 'blocked',
        gates: 'W03: distances need a decision.',
        state: { priority: 'next', decision: 'unresolved' },
      }),
      ticket('T003'),
    ]);
    const queue = buildWorkQueue(input);
    expect(queue.map((item) => item.id)).toEqual(['T002', 'T001', 'T003']);
    expect(queue[1]).toMatchObject({
      group: 'next',
      isWaiting: true,
      status: 'Blocked — choose habitat distances',
      statusClass: 'blocked',
      gates: 'W03: distances need a decision.',
    });
    expect(queue[1].reason).toContain('You marked this next.');
    expect(queue[1].reason).toContain('Blocked in the source ticket.');
  });

  it('never promotes completed work because an old next priority remains in the ledger', () => {
    const state = { priority: 'next', decision: 'unresolved' } as const;
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', {
          statusClass: 'complete',
          status: 'Complete — bounded scope',
          state,
          dependencies: ['T999'],
        }),
        ticket('T002'),
      ]),
    );
    expect(queue.map((item) => item.id)).toEqual(['T002', 'T001']);
    expect(queue[1]).toMatchObject({
      group: 'complete',
      isComplete: true,
      isWaiting: false,
      state,
      dependencies: ['T999'],
      blockingDependencies: [],
    });
    expect(queue[1].reason).toContain(
      'earlier next priority no longer applies',
    );
  });

  it('reports incomplete direct and transitive prerequisites but stops at completed scopes', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', { dependencies: ['T002', 'T003'] }),
        ticket('T002', { dependencies: ['T004'], statusClass: 'staged' }),
        ticket('T003', { statusClass: 'complete', dependencies: ['T999'] }),
        ticket('T004', { statusClass: 'partial' }),
      ]),
    );
    expect(queue.find((item) => item.id === 'T001')).toMatchObject({
      isWaiting: true,
      dependencies: ['T002', 'T003'],
      blockingDependencies: ['T002', 'T004'],
      missingDependencies: [],
      dependencyCycle: false,
    });
  });

  it('flags missing prerequisites without silently treating them as complete', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', { dependencies: ['T999', 'T998'] }),
        ticket('T002'),
      ]),
    );
    expect(queue[1]).toMatchObject({
      id: 'T001',
      isWaiting: true,
      blockingDependencies: ['T998', 'T999'],
      missingDependencies: ['T998', 'T999'],
    });
    expect(queue[1].reason).toContain('Missing prerequisites: T998, T999.');
  });

  it('terminates dependency loops and reports the loop without listing a ticket as its own prerequisite', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', { dependencies: ['T002'] }),
        ticket('T002', { dependencies: ['T003'] }),
        ticket('T003', { dependencies: ['T002'] }),
        ticket('T004', { dependencies: ['T004'] }),
      ]),
    );
    expect(queue.find((item) => item.id === 'T001')).toMatchObject({
      isWaiting: true,
      dependencyCycle: true,
      blockingDependencies: ['T002', 'T003'],
    });
    expect(queue.find((item) => item.id === 'T004')).toMatchObject({
      isWaiting: true,
      dependencyCycle: true,
      blockingDependencies: [],
      reason: 'Dependency loop needs review.',
    });
  });

  it('does not confuse shared prerequisites with a cycle', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', { dependencies: ['T002', 'T003'] }),
        ticket('T002', { dependencies: ['T004'] }),
        ticket('T003', { dependencies: ['T004'] }),
        ticket('T004'),
      ]),
    );
    expect(queue.find((item) => item.id === 'T001')).toMatchObject({
      dependencyCycle: false,
      blockingDependencies: ['T002', 'T003', 'T004'],
    });
  });

  it('keeps human follow-ups waiting after prioritization or an unrelated accepted decision', () => {
    const queue = buildWorkQueue(
      catalog(
        [
          ticket('T001', {
            state: { priority: 'next', decision: 'unresolved' },
          }),
        ],
        {
          followups: [
            followup('F04', {
              requiresHuman: true,
              state: { priority: 'next', decision: 'accepted' },
            }),
          ],
        },
      ),
    );
    expect(queue.map((item) => item.id)).toEqual(['T001', 'F04']);
    expect(queue[1]).toMatchObject({
      kind: 'followup',
      group: 'next',
      isComplete: false,
      isWaiting: true,
      requiresHuman: true,
      status: 'Human feedback needed',
    });
    expect(queue[1].reason).toContain('Waiting for human feedback.');
  });

  it('joins all categories and active follow-ups, preserving document links and original source status', () => {
    const queue = buildWorkQueue(
      catalog(
        [
          ticket('T001'),
          ticket('T002', {
            categoryId: 'E99',
            status: 'Staged — first pass only',
            statusClass: 'staged',
          }),
        ],
        { followups: [followup('F02')] },
      ),
    );
    expect(queue.map((item) => item.id)).toEqual(['F02', 'T001', 'T002']);
    expect(queue[1]).toMatchObject({
      categoryId: 'E01',
      categoryTitle: 'Saves and continuity',
      sourceId: 'doc-T001',
    });
    expect(queue[2]).toMatchObject({
      categoryId: 'E99',
      categoryTitle: 'Uncategorized',
      status: 'Staged — first pass only',
    });
    expect(queue[0]).toMatchObject({
      categoryTitle: 'Follow-ups',
      sourceId: 'doc-F02',
      isComplete: false,
    });
  });

  it('does not turn absent blockers into readiness or treat unknown source status as settled', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T001', { statusClass: 'unknown', status: 'Needs triage' }),
        ticket('T002'),
      ]),
    );
    expect(queue[0]).toMatchObject({
      id: 'T002',
      statusClass: 'queued',
      reason: 'Not scheduled yet.',
      gates: '',
    });
    expect(queue[1]).toMatchObject({
      id: 'T001',
      isWaiting: true,
      statusClass: 'unknown',
      reason: 'Source status needs review.',
    });
    expect(queue.map((item) => item.reason).join(' ')).not.toMatch(/ready/i);
  });

  it('does not infer child priorities from a category priority or proposals', () => {
    const input = catalog([ticket('T001')]);
    input.categories[0].state.priority = 'next';
    input.proposals.push({
      id: 'B06',
      title: 'Confirm a decision',
      sourceId: 'doc-B06',
      question: 'Keep the default?',
      context: 'A proposal',
      origin: 'Assistant',
      options: [
        {
          id: 'yes',
          label: 'Yes',
          description: 'Approve',
          origin: 'Assistant',
        },
      ],
      state: { priority: 'next', decision: 'accepted' },
    });
    expect(buildWorkQueue(input).map((item) => [item.id, item.group])).toEqual([
      ['T001', 'open'],
    ]);
  });

  it('preserves a staged ticket’s written gates without interpreting prose as approval or readiness', () => {
    const queue = buildWorkQueue(
      catalog([
        ticket('T006', {
          status: 'Staged — safe sleep works; later habitats remain open',
          statusClass: 'staged',
          gates: 'W03 must settle production habitat distances.',
          state: { priority: 'next', decision: 'accepted' },
        }),
      ]),
    );
    expect(queue[0]).toMatchObject({
      status: 'Staged — safe sleep works; later habitats remain open',
      statusClass: 'staged',
      gates: 'W03 must settle production habitat distances.',
      group: 'next',
      isComplete: false,
      isWaiting: true,
      reason: 'You marked this next. Review source requirements.',
    });
    expect(queue[0].reason).not.toMatch(/approved|ready/i);
  });

  it('only treats exact known no-gate phrases as settled, never a reassuring prefix', () => {
    const phrases = [
      'No additional decision is needed for this work.',
      'No new design decision for this terrain model.',
      'Nothing for fields and cottages.',
      'Nothing for these campaign rules.',
      'Nothing for the local formats covered here.',
    ];
    for (const gates of phrases) {
      const queue = buildWorkQueue(
        catalog([
          ticket('T001', {
            gates: `${gates} More work needs an approved distance.`,
          }),
          ticket('T002', { gates }),
        ]),
      );
      expect(queue[0]).toMatchObject({
        id: 'T002',
        isWaiting: false,
        gates,
        reason: 'Not scheduled yet.',
      });
      expect(queue[1]).toMatchObject({
        id: 'T001',
        isWaiting: true,
        reason: 'Review source requirements.',
      });
    }
  });

  it('does not mutate the catalog and returns detached mutable state and dependencies', () => {
    const input = catalog([
      ticket('T002', { dependencies: ['T001'] }),
      ticket('T001'),
    ]);
    const original = structuredClone(input);
    const queue = buildWorkQueue(input);
    expect(input).toEqual(original);
    queue[0].state.priority = 'next';
    queue[0].dependencies.push('T999');
    expect(input).toEqual(original);
  });

  it('recomputes order and waiting state from each refreshed catalog without caching', () => {
    const input = catalog([
      ticket('T001', { dependencies: ['T002'] }),
      ticket('T002'),
    ]);
    expect(buildWorkQueue(input).map((item) => item.id)).toEqual([
      'T002',
      'T001',
    ]);
    input.tickets[0].state.priority = 'next';
    expect(buildWorkQueue(input)[0]).toMatchObject({
      id: 'T001',
      group: 'next',
      isWaiting: true,
    });
    input.tickets[1].statusClass = 'complete';
    input.tickets[1].status = 'Complete';
    expect(buildWorkQueue(input)[0]).toMatchObject({
      id: 'T001',
      group: 'next',
      isWaiting: false,
      blockingDependencies: [],
    });
    input.tickets[0].state.priority = 'deferred';
    expect(buildWorkQueue(input)[0].group).toBe('deferred');
    input.followups.push(followup('F04', { requiresHuman: true }));
    expect(buildWorkQueue(input)[0].id).toBe('F04');
  });
});

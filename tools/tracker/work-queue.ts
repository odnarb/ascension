import type {
  TicketStatus,
  TrackerCatalog,
  TrackerEntry,
  TrackerTicket,
} from './types';

export type WorkQueueGroup = 'next' | 'open' | 'deferred' | 'complete';

export interface WorkQueueItem extends TrackerEntry {
  kind: 'ticket' | 'followup';
  categoryId: string;
  categoryTitle: string;
  status: string;
  statusClass: TicketStatus;
  dependencies: string[];
  gates: string;
  group: WorkQueueGroup;
  isComplete: boolean;
  isWaiting: boolean;
  requiresHuman: boolean;
  blockingDependencies: string[];
  missingDependencies: string[];
  dependencyCycle: boolean;
  reason: string;
}

const groupOrder: Record<WorkQueueGroup, number> = {
  next: 0,
  open: 1,
  deferred: 2,
  complete: 3,
};

const naturalOrder = (left: string, right: string): number =>
  left.localeCompare(right, 'en', { numeric: true });

// Match whole, known source phrases only. Longer or unfamiliar prose needs a
// person to review it; a leading "Nothing" or "No new" is not enough.
const noGatePhrases = new Set([
  'No additional decision is needed for this work.',
  'No new design decision for this terrain model.',
  'Nothing for fields and cottages.',
  'Nothing for these campaign rules.',
  'Nothing for the local formats covered here.',
]);

function requiresGateReview(gates: string): boolean {
  return gates.trim() !== '' && !noGatePhrases.has(gates.trim());
}

function dependencyConstraints(
  ticket: TrackerTicket,
  tickets: Map<string, TrackerTicket>,
): Pick<
  WorkQueueItem,
  'blockingDependencies' | 'missingDependencies' | 'dependencyCycle'
> {
  const blocking = new Set<string>();
  const missing = new Set<string>();
  const visited = new Set<string>();
  const visiting = new Set([ticket.id]);
  let cycle = false;

  function visit(id: string): void {
    const dependency = tickets.get(id);
    // A completed scope satisfies a prerequisite; its historical dependencies
    // do not reopen that delivered scope.
    if (dependency?.statusClass === 'complete') return;
    if (id !== ticket.id) blocking.add(id);
    if (!dependency) {
      missing.add(id);
      return;
    }
    if (visiting.has(id)) {
      cycle = true;
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);
    dependency.dependencies.forEach(visit);
    visiting.delete(id);
    visited.add(id);
  }

  if (ticket.statusClass !== 'complete') ticket.dependencies.forEach(visit);
  return {
    blockingDependencies: [...blocking].sort(naturalOrder),
    missingDependencies: [...missing].sort(naturalOrder),
    dependencyCycle: cycle,
  };
}

function queueGroup(entry: TrackerEntry, complete: boolean): WorkQueueGroup {
  if (complete) return 'complete';
  return entry.state.priority === 'normal' ? 'open' : entry.state.priority;
}

function queueReason(item: Omit<WorkQueueItem, 'reason'>): string {
  if (item.isComplete)
    return item.state.priority === 'next'
      ? 'Complete in the source ticket; its earlier next priority no longer applies.'
      : 'Complete within the source ticket’s scope.';

  const reasons: string[] = [];
  if (item.group === 'next') reasons.push('You marked this next.');
  if (item.group === 'deferred') reasons.push('You deferred this.');
  if (item.requiresHuman) reasons.push('Waiting for human feedback.');
  if (item.kind === 'ticket' && item.statusClass === 'blocked')
    reasons.push('Blocked in the source ticket.');
  if (item.kind === 'ticket' && item.statusClass === 'unknown')
    reasons.push('Source status needs review.');
  if (item.kind === 'ticket' && requiresGateReview(item.gates))
    reasons.push('Review source requirements.');
  const incomplete = item.blockingDependencies.filter(
    (id) => !item.missingDependencies.includes(id),
  );
  if (incomplete.length)
    reasons.push(`Needs ${incomplete.join(', ')} to be complete.`);
  if (item.missingDependencies.length)
    reasons.push(
      `Missing ${item.missingDependencies.length === 1 ? 'prerequisite' : 'prerequisites'}: ${item.missingDependencies.join(', ')}.`,
    );
  if (item.dependencyCycle) reasons.push('Dependency loop needs review.');
  if (!reasons.length) reasons.push('Not scheduled yet.');
  return reasons.join(' ');
}

/**
 * Derive a view of the catalog, never a second backlog or an approval decision.
 * Item priorities form groups; known waits follow other items within each
 * group. Written gates need review unless they exactly match noGatePhrases;
 * this caution does not claim that every gate is an unresolved blocker.
 * Natural ID order breaks ties, not a guessed business importance.
 * The catalog's followups list contains active rows only; completed followups
 * and proposals intentionally stay in their existing views.
 */
export function buildWorkQueue(catalog: TrackerCatalog): WorkQueueItem[] {
  const tickets = new Map(catalog.tickets.map((ticket) => [ticket.id, ticket]));
  const categories = new Map(
    catalog.categories.map((category) => [category.id, category]),
  );
  const ticketItems: WorkQueueItem[] = catalog.tickets.map((ticket) => {
    const constraints = dependencyConstraints(ticket, tickets);
    const isComplete = ticket.statusClass === 'complete';
    const item: Omit<WorkQueueItem, 'reason'> = {
      kind: 'ticket',
      id: ticket.id,
      title: ticket.title,
      sourceId: ticket.sourceId,
      state: { ...ticket.state },
      categoryId: ticket.categoryId,
      categoryTitle:
        categories.get(ticket.categoryId)?.title ?? 'Uncategorized',
      status: ticket.status,
      statusClass: ticket.statusClass,
      dependencies: [...ticket.dependencies],
      gates: ticket.gates,
      group: queueGroup(ticket, isComplete),
      isComplete,
      isWaiting:
        !isComplete &&
        (ticket.statusClass === 'blocked' ||
          ticket.statusClass === 'unknown' ||
          requiresGateReview(ticket.gates) ||
          constraints.blockingDependencies.length > 0 ||
          constraints.dependencyCycle),
      requiresHuman: false,
      ...constraints,
    };
    return { ...item, reason: queueReason(item) };
  });
  const followupItems: WorkQueueItem[] = catalog.followups.map((followup) => {
    const item: Omit<WorkQueueItem, 'reason'> = {
      kind: 'followup',
      id: followup.id,
      title: followup.title,
      sourceId: followup.sourceId,
      state: { ...followup.state },
      categoryId: '',
      categoryTitle: 'Follow-ups',
      status: followup.requiresHuman
        ? 'Human feedback needed'
        : 'Open follow-up',
      statusClass: followup.requiresHuman ? 'blocked' : 'queued',
      dependencies: [],
      gates: '',
      group: queueGroup(followup, false),
      isComplete: false,
      isWaiting: followup.requiresHuman,
      requiresHuman: followup.requiresHuman,
      blockingDependencies: [],
      missingDependencies: [],
      dependencyCycle: false,
    };
    return { ...item, reason: queueReason(item) };
  });
  return [...ticketItems, ...followupItems].sort(
    (left, right) =>
      groupOrder[left.group] - groupOrder[right.group] ||
      Number(left.isWaiting) - Number(right.isWaiting) ||
      naturalOrder(left.id, right.id),
  );
}

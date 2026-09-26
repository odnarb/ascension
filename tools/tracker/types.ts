export type TrackerActionKind =
  | 'prioritize'
  | 'defer'
  | 'note'
  | 'accept-proposal'
  | 'request-revision';

export type TicketStatus =
  | 'complete'
  | 'staged'
  | 'partial'
  | 'ready'
  | 'queued'
  | 'blocked'
  | 'unknown';

export interface TrackerState {
  priority: 'normal' | 'next' | 'deferred';
  decision: 'unresolved' | 'accepted' | 'revision-requested';
  selectedValue?: string;
  latestNote?: string;
  updatedAt?: string;
}

export interface TrackerSource {
  id: string;
  path: string;
  title: string;
}

export interface TrackerEntry {
  id: string;
  title: string;
  sourceId: string;
  state: TrackerState;
}

export interface TrackerCategory extends TrackerEntry {
  description: string;
  ticketIds: string[];
  counts: Record<TicketStatus, number>;
  sourceWarnings: string[];
}

export interface TrackerTicket extends TrackerEntry {
  categoryId: string;
  status: string;
  statusClass: TicketStatus;
  scope: string;
  scopeHeading: 'What to do' | 'What works today';
  currentState: string;
  dependencies: string[];
  gates: string;
  acceptance: { checked: boolean; text: string }[];
}

export interface TrackerProposal extends TrackerEntry {
  question: string;
  context: string;
  origin: string;
  options: { id: string; label: string; description: string; origin: string }[];
}

export interface TrackerFollowup extends TrackerEntry {
  description: string;
  evidence: string;
  requiresHuman: boolean;
}

export interface TrackerAction {
  id: string;
  at: string;
  targetId: string;
  kind: TrackerActionKind;
  value: string;
  note: string;
  actor: 'User';
  origin: string;
  sourcePath: string;
}

export interface TrackerCatalog {
  revision: string;
  csrfToken?: string;
  categories: TrackerCategory[];
  tickets: TrackerTicket[];
  proposals: TrackerProposal[];
  followups: TrackerFollowup[];
  review: {
    id: string;
    title: string;
    sourceId: string;
    score: number | null;
    mapScore: number | null;
    date: string;
    scope: string;
    humanTesting: 'pending';
  };
  sources: TrackerSource[];
  history: TrackerAction[];
  scopeNote: string;
}

export interface TrackerActionInput {
  targetId: string;
  kind: TrackerActionKind;
  value?: string;
  note?: string;
  expectedRevision: string;
}

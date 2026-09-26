import {
  createHash,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import {
  lstat,
  mkdir,
  open,
  readFile,
  readdir,
  realpath,
  rename,
  unlink,
} from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type {
  TicketStatus,
  TrackerAction,
  TrackerActionInput,
  TrackerActionKind,
  TrackerCatalog,
  TrackerCategory,
  TrackerFollowup,
  TrackerProposal,
  TrackerSource,
  TrackerState,
  TrackerTicket,
} from './types';

const LEDGER_PATH = 'docs/project-tracker/actions.md';
const LEDGER_HEADER = `# Project tracker actions

This versioned Markdown ledger records user priorities, notes, and decision choices.
Ticket delivery status remains owned by each original ticket. Recorded approvals
await reconciliation into their owning specifications and implementation.
Dates use UTC. Actor identifies the person clicking; Origin identifies the proposal source.

| ID | Recorded at (UTC) | Target | Action | Value | Note | Actor | Origin | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
`;
const ACTION_KINDS: TrackerActionKind[] = [
  'prioritize',
  'defer',
  'note',
  'accept-proposal',
  'request-revision',
];
const writeQueues = new Map<string, Promise<void>>();

export class TrackerError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'TrackerError';
  }
}

interface DocumentRecord extends TrackerSource {
  content: string;
}

function isInside(parent: string, candidate: string): boolean {
  const relative = path.relative(parent, candidate);
  return (
    relative === '' ||
    (!relative.startsWith(`..${path.sep}`) &&
      relative !== '..' &&
      !path.isAbsolute(relative))
  );
}

async function checkedPath(
  root: string,
  relative: string,
  allowMissing = false,
): Promise<string> {
  const candidate = path.resolve(root, relative);
  const docsRoot = path.join(root, 'docs');
  if (!isInside(docsRoot, candidate)) {
    throw new TrackerError(
      403,
      'Document is outside the project documentation.',
      'UNSAFE_PATH',
    );
  }
  // Check every existing ancestor, including docs itself. This also rejects
  // symlinks that stay inside the repository, keeping the write contract simple.
  let cursor = root;
  for (const segment of path.relative(root, candidate).split(path.sep)) {
    cursor = path.join(cursor, segment);
    try {
      if ((await lstat(cursor)).isSymbolicLink()) {
        throw new TrackerError(
          403,
          'Linked documentation paths are not supported.',
          'UNSAFE_PATH',
        );
      }
      if (!isInside(root, await realpath(cursor))) {
        throw new TrackerError(
          403,
          'Document is outside the project.',
          'UNSAFE_PATH',
        );
      }
    } catch (error) {
      if (allowMissing && isFsError(error, 'ENOENT')) break;
      throw error;
    }
  }
  return candidate;
}

function isFsError(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code;
}

function sourceId(relative: string): string {
  return `doc-${createHash('sha256').update(relative).digest('hex').slice(0, 16)}`;
}

function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function field(content: string, name: string): string {
  return (
    content
      .match(new RegExp(`^- \\*\\*${name}:\\*\\* (.+)$`, 'm'))?.[1]
      ?.trim() ?? ''
  );
}

function section(content: string, heading: string): string {
  const lines = content.split(/\r?\n/);
  const start = lines.findIndex(
    (line) => line.trim().toLowerCase() === `## ${heading}`.toLowerCase(),
  );
  if (start === -1) return '';
  const remaining = lines.slice(start + 1);
  const end = remaining.findIndex((line) => line.startsWith('## '));
  return remaining
    .slice(0, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

export function classifyStatus(status: string): TicketStatus {
  const match = status
    .toLowerCase()
    .match(/^(complete|staged|partial|ready|queued|blocked)\b/);
  return (match?.[1] as TicketStatus | undefined) ?? 'unknown';
}

function initialState(): TrackerState {
  return { priority: 'normal', decision: 'unresolved' };
}

function stateFor(id: string, history: TrackerAction[]): TrackerState {
  const state = initialState();
  for (const action of history) {
    if (action.targetId !== id) continue;
    state.updatedAt = action.at;
    if (action.kind === 'prioritize') state.priority = 'next';
    if (action.kind === 'defer') state.priority = 'deferred';
    if (action.kind === 'accept-proposal') {
      state.decision = 'accepted';
      state.selectedValue = action.value;
    }
    if (action.kind === 'request-revision') {
      state.decision = 'revision-requested';
      delete state.selectedValue;
    }
    if (action.note) state.latestNote = action.note;
  }
  return state;
}

async function documents(root: string): Promise<DocumentRecord[]> {
  const result: DocumentRecord[] = [];
  async function walk(relative: string): Promise<void> {
    const directory = await checkedPath(root, relative);
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries.sort((left, right) =>
      left.name.localeCompare(right.name),
    )) {
      const child = `${relative}/${entry.name}`;
      if (entry.isSymbolicLink()) {
        throw new TrackerError(
          403,
          'Linked documentation paths are not supported.',
          'UNSAFE_PATH',
        );
      }
      if (entry.isDirectory()) await walk(child);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        const content = await readFile(await checkedPath(root, child), 'utf8');
        result.push({
          id: sourceId(child),
          path: child,
          title: plain(content.match(/^# (.+)$/m)?.[1] ?? entry.name),
          content,
        });
      }
    }
  }
  await walk('docs');
  return result;
}

function escapeCell(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/\|/g, '&#124;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r\n?/g, '\n')
    .replace(/\n/g, '&#10;');
}

function unescapeCell(value: string): string {
  return value
    .replace(/&#10;/g, '\n')
    .replace(/&#124;/g, '|')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function tableRows(
  content: string,
  heading: string,
  columns: number,
): string[][] {
  const lines = section(content, heading)
    .split(/\r?\n/)
    .filter((line) => line.startsWith('|'));
  if (lines.length < 2)
    throw new TrackerError(
      422,
      `The tracker catalog is missing its ${heading} table.`,
      'INVALID_CATALOG',
    );
  return lines.slice(2).map((line) => {
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => unescapeCell(cell.trim()));
    if (cells.length !== columns || cells.some((cell) => !cell)) {
      throw new TrackerError(
        422,
        `The tracker catalog has an invalid ${heading} row.`,
        'INVALID_CATALOG',
      );
    }
    return cells;
  });
}

export function parseLedger(content: string): TrackerAction[] {
  const result: TrackerAction[] = [];
  for (const line of content.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => unescapeCell(cell.trim()));
    if (cells[0] === 'ID' || /^-+$/.test(cells[0])) continue;
    if (cells.length !== 9) {
      throw new TrackerError(
        422,
        'The tracker ledger has an invalid row. Restore or repair it before recording more actions.',
        'INVALID_LEDGER',
      );
    }
    const [id, at, targetId, kind, value, note, actor, origin, sourcePath] =
      cells;
    if (
      !id ||
      !Number.isFinite(Date.parse(at)) ||
      actor !== 'User' ||
      !ACTION_KINDS.includes(kind as TrackerActionKind)
    ) {
      throw new TrackerError(
        422,
        'The tracker ledger has an invalid action. Restore or repair it before recording more actions.',
        'INVALID_LEDGER',
      );
    }
    if (result.some((entry) => entry.id === id)) {
      throw new TrackerError(
        422,
        'The tracker ledger contains a duplicate action ID.',
        'INVALID_LEDGER',
      );
    }
    result.push({
      id,
      at,
      targetId,
      kind: kind as TrackerActionKind,
      value,
      note,
      actor,
      origin,
      sourcePath,
    });
  }
  return result;
}

function buildCatalog(records: DocumentRecord[]): TrackerCatalog {
  const sources = records.map(({ id, path: sourcePath, title }) => ({
    id,
    path: sourcePath,
    title,
  }));
  const history = parseLedger(
    records.find((record) => record.path === LEDGER_PATH)?.content ?? '',
  );
  const revisionHash = createHash('sha256');
  for (const record of records)
    revisionHash.update(`${record.path}\0${record.content}\0`);
  const tickets: TrackerTicket[] = records
    .filter((record) =>
      /^docs\/backlog\/tickets\/t\d{3}.*\.md$/i.test(record.path),
    )
    .map((record) => {
      const id = record.title.match(/^(T\d{3})\b/)?.[1] ?? '';
      const status = plain(field(record.content, 'Status'));
      return {
        id,
        title: record.title.replace(/^T\d{3}:\s*/, ''),
        categoryId: field(record.content, 'Epic').match(/E\d{2}/)?.[0] ?? '',
        sourceId: record.id,
        status,
        statusClass: classifyStatus(status),
        scope: plain(
          section(record.content, 'What to do') ||
            section(record.content, 'Current boundary') ||
            section(record.content, 'Implementation scope'),
        ),
        scopeHeading: section(record.content, 'What to do')
          ? 'What to do'
          : section(record.content, 'Current boundary')
            ? 'What works today'
            : 'What to do',
        currentState: plain(section(record.content, 'What works today')),
        dependencies: [
          ...new Set(
            (
              field(record.content, 'Needs first') ||
              field(record.content, 'Dependencies')
            ).match(/T\d{3}/g) ?? [],
          ),
        ],
        gates: plain(
          field(record.content, 'Waiting on') ||
            field(record.content, 'Decision/evidence gates'),
        ),
        acceptance: [
          ...(
            section(record.content, 'Done when') ||
            section(record.content, 'Acceptance criteria')
          ).matchAll(/^- \[([ x])\] (.+)$/gm),
        ].map((match) => ({
          checked: match[1] === 'x',
          text: plain(match[2]),
        })),
        state: stateFor(id, history),
      };
    });
  const categories: TrackerCategory[] = records
    .filter((record) =>
      /^docs\/backlog\/epics\/e\d{2}.*\.md$/i.test(record.path),
    )
    .map((record) => {
      const id = record.title.match(/^(E\d{2})\b/)?.[1] ?? '';
      const children = tickets.filter((ticket) => ticket.categoryId === id);
      const counts: TrackerCategory['counts'] = {
        complete: 0,
        staged: 0,
        partial: 0,
        ready: 0,
        queued: 0,
        blocked: 0,
        unknown: 0,
      };
      for (const ticket of children) counts[ticket.statusClass] += 1;
      const sourceWarnings: string[] = [];
      for (const line of section(
        record.content,
        'Implementation tickets',
      ).split(/\r?\n/)) {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((cell) => plain(cell));
        const child = children.find((ticket) =>
          cells[0]?.startsWith(`${ticket.id}:`),
        );
        if (child && classifyStatus(cells[1] ?? '') !== child.statusClass) {
          sourceWarnings.push(
            `${child.id}: the epic summary says “${cells[1]}”; the individual ticket says “${child.status}”. The tracker uses the individual ticket.`,
          );
        }
      }
      const description =
        record.content
          .split(/\r?\n\s*\r?\n/)
          .find(
            (paragraph) =>
              !paragraph.startsWith('#') &&
              !paragraph.startsWith('**') &&
              !paragraph.startsWith('|'),
          ) ?? '';
      return {
        id,
        title: record.title.replace(/^E\d{2}:\s*/, ''),
        sourceId: record.id,
        description: plain(description),
        ticketIds: children.map((ticket) => ticket.id),
        counts,
        sourceWarnings,
        state: stateFor(id, history),
      };
    });
  const authored = records.find(
    (record) => record.path === 'docs/project-tracker/catalog.md',
  );
  if (!authored)
    throw new TrackerError(
      422,
      'The Markdown tracker catalog is missing.',
      'INVALID_CATALOG',
    );
  const sourceFor = (relative: string): string => {
    const found = records.find((record) => record.path === relative);
    if (!found)
      throw new TrackerError(
        422,
        'A tracker catalog source is missing from the documentation.',
        'INVALID_CATALOG',
      );
    return found.id;
  };
  const optionRows = tableRows(authored.content, 'Options', 5);
  const proposals: TrackerProposal[] = tableRows(
    authored.content,
    'Proposals',
    6,
  ).map(([id, title, question, context, origin, relative]) => ({
    id,
    title,
    question,
    context,
    origin,
    sourceId: sourceFor(relative),
    state: stateFor(id, history),
    options: optionRows
      .filter((row) => row[0] === id)
      .map(([, optionId, label, description, optionOrigin]) => ({
        id: optionId,
        label,
        description,
        origin: optionOrigin,
      })),
  }));
  const followups: TrackerFollowup[] = tableRows(
    authored.content,
    'Followups',
    6,
  ).map(([id, title, description, evidence, requiresHuman, relative]) => ({
    id,
    title,
    description,
    evidence,
    requiresHuman: requiresHuman === 'yes',
    sourceId: sourceFor(relative),
    state: stateFor(id, history),
  }));
  const reviewRows = tableRows(authored.content, 'Review', 6);
  if (
    reviewRows.length !== 1 ||
    proposals.some(
      (proposal) => !/^B\d{2}$/.test(proposal.id) || !proposal.options.length,
    ) ||
    followups.some((followup) => !/^F\d{2}$/.test(followup.id))
  ) {
    throw new TrackerError(
      422,
      'The Markdown tracker catalog has an invalid entry.',
      'INVALID_CATALOG',
    );
  }
  const curatedIds = [...proposals, ...followups].map((item) => item.id);
  if (
    new Set(curatedIds).size !== curatedIds.length ||
    proposals.some(
      (proposal) =>
        new Set(proposal.options.map((option) => option.id)).size !==
        proposal.options.length,
    ) ||
    optionRows.some(
      ([proposalId, optionId]) =>
        !proposals.some((proposal) => proposal.id === proposalId) ||
        !/^[a-z][a-z0-9-]{0,79}$/.test(optionId),
    ) ||
    tableRows(authored.content, 'Followups', 6).some(
      (row) => !['yes', 'no'].includes(row[4]),
    )
  ) {
    throw new TrackerError(
      422,
      'The Markdown tracker catalog contains duplicate or invalid choices.',
      'INVALID_CATALOG',
    );
  }
  const [
    reviewId,
    reviewTitle,
    reviewDate,
    reviewPath,
    reviewScope,
    humanTesting,
  ] = reviewRows[0];
  if (humanTesting !== 'pending')
    throw new TrackerError(
      422,
      'Update the review contract when human evidence is recorded.',
      'INVALID_CATALOG',
    );
  const reviewSource = sourceFor(reviewPath);
  const review =
    records.find((record) => record.id === reviewSource)?.content ?? '';
  return {
    revision: revisionHash.digest('hex'),
    categories,
    tickets,
    proposals,
    followups,
    sources,
    history,
    review: {
      id: reviewId,
      title: reviewTitle,
      sourceId: reviewSource,
      score:
        Number(review.match(/(?:Round|Candidate) \d+:\s*([\d.]+)\/10/)?.[1]) ||
        null,
      mapScore:
        Number(
          review.match(/map arrangement:\s*([\d.]+)\/10/)?.[1] ??
            review.match(
              /Candidate \d+:\s*([\d.]+)\/10 for the compact alpha map/,
            )?.[1],
        ) || null,
      date: reviewDate,
      scope: reviewScope,
      humanTesting: 'pending',
    },
    scopeNote:
      'Delivery comes from individual ticket files. Complete means its bounded scope is delivered; staged means only part is delivered. Tracker priorities and recorded approvals do not alter delivery status. Approval still needs reconciliation into the owning specification and implementation.',
  };
}

export async function loadCatalog(root: string): Promise<TrackerCatalog> {
  return buildCatalog(await documents(await realpath(root)));
}

export async function readTrackerDocument(
  root: string,
  id: string,
): Promise<{ path: string; content: string }> {
  const record = (await documents(await realpath(root))).find(
    (entry) => entry.id === id,
  );
  if (!record)
    throw new TrackerError(
      404,
      'Document not found in the project catalog.',
      'DOCUMENT_NOT_FOUND',
    );
  return { path: record.path, content: record.content };
}

function validateInput(value: unknown): TrackerActionInput {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new TrackerError(
      400,
      'An action object is required.',
      'INVALID_ACTION',
    );
  const input = value as Record<string, unknown>;
  if (
    Object.keys(input).some(
      (key) =>
        !['targetId', 'kind', 'value', 'note', 'expectedRevision'].includes(
          key,
        ),
    )
  ) {
    throw new TrackerError(
      400,
      'The action contains unsupported fields.',
      'INVALID_ACTION',
    );
  }
  if (
    typeof input.targetId !== 'string' ||
    !/^(?:T\d{3}|E\d{2}|F\d{2}|B\d{2})$/.test(input.targetId)
  ) {
    throw new TrackerError(
      400,
      'Choose a known tracker item.',
      'INVALID_TARGET',
    );
  }
  if (
    typeof input.kind !== 'string' ||
    !ACTION_KINDS.includes(input.kind as TrackerActionKind)
  ) {
    throw new TrackerError(
      400,
      'Choose a supported tracker action.',
      'INVALID_ACTION',
    );
  }
  if (
    typeof input.expectedRevision !== 'string' ||
    !/^[a-f\d]{64}$/.test(input.expectedRevision)
  ) {
    throw new TrackerError(
      400,
      'Reload the tracker before recording this action.',
      'INVALID_REVISION',
    );
  }
  for (const key of ['value', 'note']) {
    if (
      input[key] !== undefined &&
      (typeof input[key] !== 'string' ||
        (input[key] as string).length > (key === 'note' ? 4000 : 120) ||
        Array.from(input[key] as string).some((character) => {
          const code = character.codePointAt(0) ?? 0;
          return code < 32 && ![9, 10, 13].includes(code);
        }))
    ) {
      throw new TrackerError(
        400,
        `${key === 'note' ? 'Note' : 'Value'} is invalid or too long.`,
        'INVALID_ACTION',
      );
    }
  }
  return {
    targetId: input.targetId,
    kind: input.kind as TrackerActionKind,
    value: (input.value as string | undefined)?.trim() ?? '',
    note: (input.note as string | undefined)?.trim() ?? '',
    expectedRevision: input.expectedRevision,
  };
}

async function atomicWrite(root: string, content: string): Promise<void> {
  const destination = await checkedPath(root, LEDGER_PATH, true);
  await mkdir(path.dirname(destination), { recursive: true });
  await checkedPath(root, LEDGER_PATH, true);
  const temporary = `${destination}.${randomUUID()}.tmp`;
  try {
    const file = await open(temporary, 'wx');
    try {
      await file.writeFile(content, 'utf8');
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(temporary, destination);
  } finally {
    await unlink(temporary).catch((error: unknown) => {
      if (!isFsError(error, 'ENOENT')) throw error;
    });
  }
}

export async function appendAction(
  root: string,
  rawInput: unknown,
): Promise<TrackerCatalog> {
  const input = validateInput(rawInput);
  const canonicalRoot = await realpath(root);
  const previous = writeQueues.get(canonicalRoot) ?? Promise.resolve();
  let release: () => void = () => undefined;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  const current = previous.then(() => hold);
  writeQueues.set(canonicalRoot, current);
  await previous;
  try {
    const records = await documents(canonicalRoot);
    const catalog = buildCatalog(records);
    if (catalog.revision !== input.expectedRevision) {
      throw new TrackerError(
        409,
        'The documentation changed. Reload, review the new information, and try again.',
        'REVISION_CONFLICT',
      );
    }
    const target = [
      ...catalog.tickets,
      ...catalog.categories,
      ...catalog.followups,
      ...catalog.proposals,
    ].find((entry) => entry.id === input.targetId);
    if (!target)
      throw new TrackerError(
        400,
        'Choose a known tracker item.',
        'INVALID_TARGET',
      );
    const proposal = catalog.proposals.find(
      (entry) => entry.id === input.targetId,
    );
    if (
      input.kind === 'accept-proposal' &&
      (!proposal ||
        !proposal.options.some((option) => option.id === input.value))
    ) {
      throw new TrackerError(
        400,
        'Choose an available decision option.',
        'INVALID_OPTION',
      );
    }
    if (input.kind === 'request-revision' && !proposal) {
      throw new TrackerError(
        400,
        'Only a proposal can be sent for revision.',
        'INVALID_ACTION',
      );
    }
    if (['note', 'request-revision'].includes(input.kind) && !input.note) {
      throw new TrackerError(
        400,
        'Add a note explaining this action.',
        'NOTE_REQUIRED',
      );
    }
    if (input.kind !== 'accept-proposal' && input.value) {
      throw new TrackerError(
        400,
        'This action does not accept an option value.',
        'INVALID_OPTION',
      );
    }
    const action: TrackerAction = {
      id: randomUUID(),
      at: new Date().toISOString(),
      targetId: input.targetId,
      kind: input.kind,
      value: input.value ?? '',
      note: input.note ?? '',
      actor: 'User',
      origin:
        input.kind === 'accept-proposal'
          ? (proposal?.options.find((option) => option.id === input.value)
              ?.origin ?? 'User instruction')
          : (proposal?.origin ?? 'User instruction'),
      sourcePath:
        catalog.sources.find((source) => source.id === target.sourceId)?.path ??
        '',
    };
    const ledger =
      records.find((record) => record.path === LEDGER_PATH)?.content ??
      LEDGER_HEADER;
    const row = [
      action.id,
      action.at,
      action.targetId,
      action.kind,
      action.value,
      action.note,
      action.actor,
      action.origin,
      action.sourcePath,
    ]
      .map(escapeCell)
      .join(' | ');
    await atomicWrite(canonicalRoot, `${ledger.trimEnd()}\n| ${row} |\n`);
    return loadCatalog(canonicalRoot);
  } finally {
    release();
    if (writeQueues.get(canonicalRoot) === current)
      writeQueues.delete(canonicalRoot);
  }
}

function header(request: IncomingMessage, name: string): string {
  const value = request.headers[name];
  return typeof value === 'string' ? value : '';
}

function verifyLocalRequest(request: IncomingMessage): string {
  const remote = request.socket.remoteAddress ?? '';
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote)) {
    throw new TrackerError(
      403,
      'The tracker is available only on this computer.',
      'LOCAL_ONLY',
    );
  }
  const host = header(request, 'host');
  if (!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(host)) {
    throw new TrackerError(
      403,
      'Use the tracker through its local address.',
      'LOCAL_ONLY',
    );
  }
  return `http://${host}`;
}

async function readBody(request: IncomingMessage): Promise<unknown> {
  if (
    header(request, 'content-type').split(';')[0].trim() !== 'application/json'
  ) {
    throw new TrackerError(
      415,
      'Send the action as JSON.',
      'INVALID_CONTENT_TYPE',
    );
  }
  const declaredLength = Number(header(request, 'content-length'));
  if (declaredLength > 65536)
    throw new TrackerError(413, 'The action is too large.', 'BODY_TOO_LARGE');
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk as string);
    size += buffer.length;
    if (size > 65536)
      throw new TrackerError(413, 'The action is too large.', 'BODY_TOO_LARGE');
    chunks.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    throw new TrackerError(
      400,
      'The action could not be read. Reload and try again.',
      'INVALID_JSON',
    );
  }
}

function json(response: ServerResponse, status: number, value: unknown): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Referrer-Policy': 'no-referrer',
  });
  response.end(JSON.stringify(value));
}

export function createTrackerHandler(root: string) {
  const token = randomBytes(32).toString('hex');
  return async (
    request: IncomingMessage,
    response: ServerResponse,
    next?: () => void,
  ): Promise<void> => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/tracker')) {
      if (next) next();
      else json(response, 404, { error: 'Not found.', code: 'NOT_FOUND' });
      return;
    }
    try {
      const origin = verifyLocalRequest(request);
      if (request.method === 'GET' && url.pathname === '/api/tracker') {
        json(response, 200, { ...(await loadCatalog(root)), csrfToken: token });
      } else if (
        request.method === 'GET' &&
        url.pathname === '/api/tracker/document'
      ) {
        json(
          response,
          200,
          await readTrackerDocument(root, url.searchParams.get('id') ?? ''),
        );
      } else if (
        request.method === 'POST' &&
        url.pathname === '/api/tracker/actions'
      ) {
        const suppliedToken = header(request, 'x-tracker-token');
        if (
          header(request, 'origin') !== origin ||
          !/^[a-f\d]{64}$/.test(suppliedToken) ||
          !timingSafeEqual(Buffer.from(suppliedToken), Buffer.from(token))
        ) {
          throw new TrackerError(
            403,
            'Refresh the local tracker before recording a decision.',
            'INVALID_ORIGIN_OR_TOKEN',
          );
        }
        json(response, 200, {
          ...(await appendAction(root, await readBody(request))),
          csrfToken: token,
        });
      } else {
        json(response, 404, {
          error: 'Tracker endpoint not found.',
          code: 'NOT_FOUND',
        });
      }
    } catch (error) {
      if (error instanceof TrackerError)
        json(response, error.status, {
          error: error.message,
          code: error.code,
        });
      else
        json(response, 500, {
          error:
            'The project documentation could not be read or saved. No completion status was changed. Check the local server and retry.',
          code: 'DOCUMENT_IO_ERROR',
        });
    }
  };
}

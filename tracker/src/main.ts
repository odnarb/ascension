import './style.css';
import type {
  TrackerCatalog,
  TicketStatus,
  TrackerEntry,
  TrackerActionKind,
} from '../../tools/tracker/types';
import { renderMarkdown } from './markdown';
import { renderWorkQueue, type QueueFilters } from './work-queue';

const app = document.querySelector<HTMLDivElement>('#app')!;
let catalog: TrackerCatalog;
let selectedCategory = 'E06';
let notice = '';
let actionError = '';
let conflict = false;
let saving = false;
let mobileAreasOpen = !matchMedia('(max-width: 900px)').matches;
const drafts = new Map<string, { value: string; note: string }>();
const sourceCache = new Map<string, { path: string; content: string }>();
let sourceLoading = '';
let sourceError = '';
let sourceReturn = '#category/E06';
let filter = '';
let statusFilter = '';
const queueFilters: QueueFilters = { search: '', area: '', show: 'open' };
const detailReturns = new Map<string, string>();

function route(): { type: string; id: string } {
  const [type = 'category', id = 'E06'] = location.hash.slice(1).split('/');
  return { type: type || 'category', id };
}

const categoryNames: Record<string, string> = {
  E01: 'Save & continuity',
  E02: 'Homestead & time',
  E03: 'Trade & equipment',
  E04: 'World & travel',
  E05: 'Wildlife & residents',
  E06: 'Campaign & lineage',
  E07: 'Responsibility & ascension',
  E08: 'Pursuit & restoration',
  E09: 'Appearance & animation',
};
const paths: Record<string, string> = {
  E01: '<rect x="4" y="3" width="24" height="27" rx="2"/><path d="M10 3v9h13V3M10 30V19h14v11M18 6v3"/>',
  E02: '<path d="m2 15 14-13 14 13M6 12v18h20V12M12 30V19h8v11"/>',
  E03: '<ellipse cx="13" cy="8" rx="10" ry="5"/><path d="M3 8v12c0 7 20 7 20 0V8M3 14c0 7 20 7 20 0M3 20c0 7 20 7 20 0M25 15c9 2 9 10 0 12"/>',
  E04: '<path d="m3 7 9-4 8 4 9-4v23l-9 4-8-4-9 4ZM12 3v23M20 7v23"/>',
  E05: '<ellipse cx="7" cy="10" rx="3" ry="5"/><ellipse cx="16" cy="6" rx="3" ry="5"/><ellipse cx="25" cy="10" rx="3" ry="5"/><path d="M6 24c0-6 7-10 10-10s10 4 10 10c0 8-7 2-10 2s-10 6-10-2Z"/>',
  E06: '<path d="M1 4h30M7 4v27l9-6 9 6V4M12 19l4-10 4 10M13 16h6"/>',
  E07: '<path d="M3 29V21M9 29V17M15 29V12M21 29V8M27 29V3"/>',
  E08: '<path d="M5 26C-2 8 18 5 29 3c-2 12-5 31-22 22M3 30 23 10"/>',
  E09: '<path d="M16 2c-1 10-4 13-14 14 10 1 13 4 14 14 1-10 4-13 14-14C20 15 17 12 16 2Z"/>',
  book: '<path d="M16 7C10 3 4 3 2 5v23c5-2 9-1 14 2 5-3 9-4 14-2V5c-3-2-9-2-14 2ZM16 7v23"/>',
  arrow: '<path d="m12 6 10 10-10 10"/>',
  check: '<path d="m7 16 6 6 12-13"/>',
  pause: '<path d="M12 7v18M21 7v18"/>',
};
function icon(name: string, className = ''): string {
  return `<svg class="icon ${className}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.book}</svg>`;
}
function esc(value: unknown): string {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
}
function countSummary(counts: Record<TicketStatus, number>): string {
  return Object.entries(counts)
    .filter(([, n]) => n > 0)
    .map(([status, n]) => `${n} ${status}`)
    .join(' · ');
}
function statusLabel(status: TicketStatus): string {
  return status[0].toUpperCase() + status.slice(1);
}
function sourceLink(id: string): string {
  return `<a class="button source-button" href="#source/${esc(id)}">${icon('book')}Read source</a>`;
}
function categoryView(id: string): string {
  const category = catalog.categories.find((c) => c.id === id);
  if (!category) return missingView();
  const tickets = catalog.tickets.filter((t) => t.categoryId === id);
  const followup = catalog.followups[0];
  const shown = tickets.filter(
    (t) =>
      `${t.id} ${t.title}`.toLowerCase().includes(filter.toLowerCase()) &&
      (!statusFilter || t.statusClass === statusFilter),
  );
  return `<header class="pane-heading">${sourceLink(category.sourceId)}<h1 tabindex="-1">${esc(categoryNames[id] ?? category.title)}</h1><p class="category-summary">${tickets.length} tickets · ${esc(countSummary(category.counts))}</p></header>
    ${id === 'E09' ? '<p class="scope-note">Production art remains deferred from the mechanical POC.</p>' : ''}
    ${category.sourceWarnings.length ? `<details class="source-warning"><summary>Source index differs (${category.sourceWarnings.length})</summary><ul>${category.sourceWarnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></details>` : ''}
    ${
      tickets.length > 8
        ? `<div class="filter-bar"><label>Find a ticket<input id="ticket-search" type="search" value="${esc(filter)}" placeholder="Title or ticket ID" /></label><label>Delivery status<select id="status-filter"><option value="">All states</option>${Object.keys(
            category.counts,
          )
            .filter((s) => category.counts[s as TicketStatus])
            .map(
              (s) =>
                `<option value="${s}" ${s === statusFilter ? 'selected' : ''}>${statusLabel(s as TicketStatus)}</option>`,
            )
            .join('')}</select></label></div>`
        : ''
    }
    <div class="ticket-list">${shown.map((t) => `<a class="ticket-row" href="#ticket/${t.id}" title="${esc(t.title)}"><span class="ticket-id">${t.id}</span><span class="ticket-title">${esc(t.title)}${t.state.priority !== 'normal' ? `<small class="priority-inline">${t.state.priority === 'next' ? 'Prioritized next' : 'Deferred in planner'}</small>` : ''}</span><span class="badge ${t.statusClass}">${icon(t.statusClass === 'complete' ? 'check' : 'pause')}${statusLabel(t.statusClass)}</span>${icon('arrow', 'disclosure')}</a>`).join('') || '<p class="empty-state">No tickets match. Clear the search or choose another status.</p>'}</div>
    ${followup ? `<div class="followup-callout"><p>${esc(followup.title)}</p><a class="button primary" href="#followup/${esc(followup.id)}">View follow-up ${icon('arrow')}</a></div>` : ''}`;
}
function missingView(): string {
  return '<h1 tabindex="-1">Item not found</h1><p class="lead">This item is no longer in the document catalog.</p><a class="button" href="#category/E06">Return to overview</a>';
}
function detailHeading(
  title: string,
  sourceId?: string,
  back = '#category/' + selectedCategory,
): string {
  return `<div class="detail-heading"><h1 tabindex="-1">${esc(title)}</h1>${sourceId ? sourceLink(sourceId) : ''}</div><a class="back-link" href="${esc(back)}">Back to ${back === '#queue' ? 'work queue' : back === '#review' ? 'review notes' : back === '#decisions' ? 'decisions' : 'overview'}</a>`;
}
function draft(id: string): { value: string; note: string } {
  if (!drafts.has(id)) {
    const proposal = catalog.proposals.find((p) => p.id === id);
    drafts.set(id, { value: proposal?.state.selectedValue ?? '', note: '' });
  }
  return drafts.get(id)!;
}
function priorityControls(entry: TrackerEntry): string {
  const d = draft(entry.id);
  return `<section class="planning-controls"><h2>Plan this work</h2><p class="muted">Planning priority: <strong>${entry.state.priority === 'next' ? 'Next' : entry.state.priority === 'deferred' ? 'Deferred' : 'Unscheduled'}</strong>. Changing priority does not mark the work complete.</p><div class="button-row"><button data-action="prioritize" data-target="${entry.id}" ${saving || conflict || entry.state.priority === 'next' ? 'disabled' : ''}>Prioritize next</button><button data-action="defer" data-target="${entry.id}" ${saving || conflict || entry.state.priority === 'deferred' ? 'disabled' : ''}>Defer</button></div><form data-note-form="${entry.id}"><label for="note-${entry.id}">Note</label><textarea id="note-${entry.id}" name="note" rows="3" maxlength="4000" data-draft="${entry.id}">${esc(d.note)}</textarea><p class="field-help">Your note is saved with this ticket and dated in the project history.</p><button type="submit" ${saving || conflict ? 'disabled' : ''}>${saving ? 'Saving…' : 'Save note'}</button></form>${entry.state.latestNote ? `<div class="last-note"><h3>Latest note</h3><p>${esc(entry.state.latestNote)}</p></div>` : ''}</section>`;
}
function ticketView(id: string): string {
  const ticket = catalog.tickets.find((t) => t.id === id);
  if (!ticket) return missingView();
  const statusDetail =
    ticket.statusClass === 'unknown'
      ? ticket.status
      : ticket.status.replace(
          /^(complete|staged|partial|ready|queued|blocked)\b/i,
          '',
        );
  return `${detailHeading(`${ticket.id}: ${ticket.title}`, ticket.sourceId, detailReturns.get(`#ticket/${id}`) ?? `#category/${ticket.categoryId}`)}
    <p class="delivery-status"><span class="badge ${ticket.statusClass}">${statusLabel(ticket.statusClass)}</span>${esc(statusDetail)}</p>
    ${ticket.statusClass === 'complete' ? '<p class="scope-note">The work listed here is complete. Any remaining work is described below or in linked tickets.</p>' : ''}
    <section class="prose"><h2>${esc(ticket.scopeHeading)}</h2><p>${esc(ticket.scope || 'Read the full ticket for details.')}</p>
    ${ticket.currentState ? `<h2>What works today</h2><p>${esc(ticket.currentState)}</p>` : ''}
    <h2>What needs to happen first</h2>
    ${
      ticket.dependencies.length
        ? `<p>Related work: ${ticket.dependencies
            .map((d) => {
              const dependency = catalog.tickets.find(
                (entry) => entry.id === d,
              );
              return `<a href="#ticket/${d}">${d}${dependency ? ': ' + esc(dependency.title) : ''}</a>${dependency ? ' (' + statusLabel(dependency.statusClass).toLowerCase() + ')' : ''}`;
            })
            .join('; ')}.</p>`
        : ''
    }
    <p>${esc(ticket.gates || 'Nothing else is needed before starting.')}</p>
    <h2>Done when</h2><ul class="acceptance-list">${ticket.acceptance.map((a) => `<li><span>${a.checked ? 'Done' : 'To do'}</span>${esc(a.text)}</li>`).join('') || '<li>Read the full ticket for its completion checks.</li>'}</ul></section>${priorityControls(ticket)}`;
}
function decisionsView(): string {
  return `<h1 tabindex="-1">Decisions</h1><p class="lead">Review a proposal, choose an option, then record your decision.</p><p class="scope-note">Choices are saved to <code>docs/project-tracker/actions.md</code>. Approved choices still need an update to the owning specification and implementation.</p>${
    catalog.proposals
      .map((p, index) => {
        const d = draft(p.id);
        return `<details class="proposal" ${index === 0 || p.state.decision !== 'unresolved' ? 'open' : ''}><summary><span>${p.id} · ${esc(p.title)}</span></summary><div class="proposal-body"><p class="proposal-origin">${esc(p.origin)} · ${p.state.decision === 'accepted' ? 'Approved · specification update pending' : p.state.decision === 'revision-requested' ? 'Revision requested' : 'Not yet approved'}</p><p>${esc(p.context)}</p><a class="text-link" href="#source/${p.sourceId}">Read proposal source</a><form data-proposal-form="${p.id}"><fieldset ${saving ? 'disabled' : ''}><legend>${esc(p.question)}</legend>${p.options.map((o) => `<label class="choice"><input type="radio" name="choice-${p.id}" value="${esc(o.id)}" data-choice="${p.id}" ${d.value === o.id ? 'checked' : ''}/><span><strong>${esc(o.label)}</strong><span>${esc(o.description)}</span><small>Idea origin: ${esc(o.origin)}</small></span></label>`).join('')}</fieldset><label for="decision-note-${p.id}">Decision note</label><textarea id="decision-note-${p.id}" rows="3" maxlength="4000" data-draft="${p.id}">${esc(d.note)}</textarea><p class="field-help">Optional context. Your choice records Actor: User; the option’s original attribution is preserved.</p><div class="button-row"><button class="primary" type="submit" ${saving || conflict ? 'disabled' : ''}>${saving ? 'Saving…' : 'Record decision'}</button><button type="button" data-action="request-revision" data-target="${p.id}" ${saving || conflict ? 'disabled' : ''}>Request revision</button></div><p class="field-help">A revision request needs a note. No game code or ticket completion changes from these controls.</p></form>${p.state.updatedAt ? `<p class="saved-meta">Last recorded ${formatDate(p.state.updatedAt)} · Actor: User</p>` : ''}</div></details>`;
      })
      .join('') ||
    '<p class="empty-state">No proposals are in the curated queue. Add the next proposal to the Markdown catalog.</p>'
  }`;
}
function reviewView(): string {
  const related = catalog.tickets.filter((t) =>
    ['T001', 'T007'].includes(t.id),
  );
  return `${detailHeading('Review notes', catalog.review.sourceId)}<p class="review-detail-score">${esc(catalog.review.title)} · <strong>${catalog.review.score ?? 'Unscored'} / 10</strong></p><p>Reviewed <time datetime="${esc(catalog.review.date)}">${esc(reviewDate())}</time></p><p>${esc(catalog.review.scope)}</p><p class="scope-note">Map arrangement: ${catalog.review.mapScore ?? 'unscored'}/10. Human playtesting remains pending.</p><h2 class="section-heading">Critique follow-ups</h2><div class="followup-list">${catalog.followups.map((f) => `<a href="#followup/${f.id}"><span><strong>${esc(f.title)}</strong><small>${f.requiresHuman ? 'Awaiting your play feedback' : f.state.priority === 'next' ? 'Prioritized next' : f.state.priority === 'deferred' ? 'Deferred in planner' : 'Evidence extension'}</small></span>${icon('arrow')}</a>`).join('') || '<p>No follow-ups are listed in the current catalog.</p>'}</div><p class="field-help">These are review follow-ups, not newly discovered missing gameplay.</p>${related.length ? `<h2 class="section-heading">Related backlog</h2>${related.map((t) => `<p class="scope-note"><a class="text-link" href="#ticket/${t.id}">${t.id}: ${esc(t.title)}</a> — ${esc(t.status)}</p>`).join('')}` : ''}`;
}
function reviewDate(): string {
  const value = new Date(`${catalog.review.date}T00:00:00Z`);
  return Number.isNaN(value.valueOf())
    ? catalog.review.date
    : value.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
}
function followupView(id: string): string {
  const followup = catalog.followups.find((f) => f.id === id);
  if (!followup) return missingView();
  return `${detailHeading(followup.title, followup.sourceId, detailReturns.get(`#followup/${id}`) ?? '#review')}<p class="lead">${esc(followup.description)}</p>${followup.requiresHuman ? '<p class="scope-note">Human feedback is pending. Automated checks do not count as a player’s experience.</p>' : ''}<section class="prose"><h2>Evidence & limits</h2><p>${esc(followup.evidence)}</p></section>${priorityControls(followup)}`;
}
function formatDate(date: string): string {
  return `${new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(date))} UTC`;
}
function historyView(): string {
  const ledger = catalog.sources.find(
    (s) => s.path === 'docs/project-tracker/actions.md',
  );
  return `${detailHeading('History', ledger?.id)}<p class="lead">The dated record of your decisions, priorities, and notes.</p>${
    catalog.history.length
      ? `<ol class="history-list">${[...catalog.history]
          .reverse()
          .map((a) => {
            const target = [
              ...catalog.tickets,
              ...catalog.followups,
              ...catalog.categories,
              ...catalog.proposals,
            ].find((t) => t.id === a.targetId);
            const proposal = catalog.proposals.find((p) => p.id === a.targetId);
            const actionLabels: Record<TrackerActionKind, string> = {
              'accept-proposal': 'Decision recorded',
              'request-revision': 'Revision requested',
              prioritize: 'Prioritized next',
              defer: 'Deferred',
              note: 'Note added',
            };
            const chosen =
              proposal?.options.find((o) => o.id === a.value)?.label ?? a.value;
            const targetRoute = a.targetId.startsWith('T')
              ? `#ticket/${a.targetId}`
              : a.targetId.startsWith('F')
                ? `#followup/${a.targetId}`
                : a.targetId.startsWith('E')
                  ? `#category/${a.targetId}`
                  : '#decisions';
            return `<li><h2>${actionLabels[a.kind]} <span>· ${a.targetId}</span></h2><p><a href="${targetRoute}">${esc(target?.title ?? a.targetId)}</a>${chosen ? ` — ${esc(chosen)}` : ''}</p>${a.note ? `<p class="history-note">${esc(a.note)}</p>` : ''}<p class="saved-meta"><time datetime="${esc(a.at)}">${formatDate(a.at)}</time> · Actor: ${esc(a.actor)} · Origin: ${esc(a.origin)}</p><p class="source-path">Source: ${esc(a.sourcePath)}</p></li>`;
          })
          .join('')}</ol>`
      : '<div class="empty-state"><h2>No decisions recorded yet</h2><p>Choose a proposal or add a planning note to start the ledger.</p><a class="button primary" href="#decisions">Review decisions</a></div>'
  }`;
}
function sourceView(id: string): string {
  const source = catalog.sources.find((s) => s.id === id);
  if (!source) return missingView();
  const doc = sourceCache.get(id);
  if (!doc && sourceLoading !== id && !sourceError) void loadSource(id);
  return `${detailHeading(source.title, undefined, sourceReturn)}<p class="source-path">${esc(source.path)} · Read-only source</p>${sourceError ? `<p role="alert">${esc(sourceError)}</p><button data-retry-source="${id}">Retry document</button>` : doc ? `<article class="markdown-document">${renderMarkdown(doc.content, doc.path, catalog.sources)}</article>` : '<p class="loading-state" role="status">Reading the source document…</p>'}`;
}
async function loadSource(id: string): Promise<void> {
  sourceLoading = id;
  try {
    const response = await fetch(
      `/api/tracker/document?id=${encodeURIComponent(id)}`,
    );
    if (!response.ok)
      throw new Error(
        'The source could not be loaded. Retry or refresh the documents.',
      );
    sourceCache.set(
      id,
      (await response.json()) as { path: string; content: string },
    );
    sourceError = '';
  } catch (error) {
    sourceError =
      error instanceof Error ? error.message : 'Unable to read this document.';
  } finally {
    sourceLoading = '';
    if (route().type === 'source' && route().id === id) render();
  }
}
function contentView(): string {
  const r = route();
  if (r.type === 'queue')
    return renderWorkQueue(
      catalog,
      queueFilters,
      categoryNames,
      selectedCategory,
      saving || conflict,
    );
  if (r.type === 'ticket') return ticketView(r.id);
  if (r.type === 'decisions') return decisionsView();
  if (r.type === 'review') return reviewView();
  if (r.type === 'followup') return followupView(r.id);
  if (r.type === 'history') return historyView();
  if (r.type === 'source') return sourceView(r.id);
  if (r.type === 'category') return categoryView(r.id);
  return missingView();
}
function render(): void {
  const r = route();
  app.classList.toggle('queue-mode', r.type === 'queue');
  const active =
    r.type === 'queue' || detailReturns.get(location.hash) === '#queue'
      ? 'queue'
      : r.type === 'decisions'
        ? 'decisions'
        : ['review', 'followup'].includes(r.type)
          ? 'review'
          : r.type === 'history'
            ? 'history'
            : 'category';
  const focused = document.activeElement?.id;
  const selection =
    document.activeElement instanceof HTMLInputElement
      ? document.activeElement.selectionStart
      : null;
  const content = contentView();
  const backlog = catalog.sources.find(
    (s) => s.path === 'docs/backlog/README.md',
  );
  app.innerHTML = `<header class="masthead"><a href="#category/E06" class="brand" aria-label="Ascension project ledger"><span class="brand-rune">A</span><span><strong>Ascension</strong><small>Project ledger</small></span></a><nav class="primary-nav" aria-label="Main navigation">${[
    ['queue', 'Work queue', '#queue'],
    ['category', 'Overview', `#category/${selectedCategory}`],
    ['decisions', 'Decisions', '#decisions'],
    ['review', 'Review notes', '#review'],
    ['history', 'History', '#history'],
  ]
    .map(
      ([key, label, href]) =>
        `<a href="${href}" ${active === key ? 'aria-current="page"' : ''}>${label}</a>`,
    )
    .join(
      '',
    )}</nav><div class="poc-status"><span>Mechanical POC delivered</span><small>Human playtest pending</small></div><a class="review-score" href="#review"><small>${esc(catalog.review.title)} · <time datetime="${esc(catalog.review.date)}">${esc(reviewDate())}</time></small><strong>${catalog.review.score ?? '—'} / 10</strong></a></header>
    <div class="workspace"><details class="category-index" ${mobileAreasOpen ? 'open' : ''}><summary>Project areas</summary><nav class="category-grid" aria-label="Project areas">${catalog.categories.map((c) => `<button class="category-tile ${c.id === selectedCategory ? 'selected' : ''}" data-category="${c.id}" aria-label="${esc(categoryNames[c.id] ?? c.title)}" aria-pressed="${c.id === selectedCategory}">${icon(c.id)}<span><span class="category-title">${esc(categoryNames[c.id] ?? c.title)}</span><small>${c.ticketIds.length} tickets</small></span></button>`).join('')}</nav></details><main id="content" class="reading-pane ${r.type === 'category' ? '' : 'detail'}" tabindex="-1"><div id="save-notice" role="status" aria-live="polite" ${notice ? 'class="save-notice" tabindex="-1"' : ''}>${esc(notice)}</div>${actionError ? `<div id="action-error" class="action-error" role="alert" tabindex="-1"><p>${esc(actionError)}</p>${conflict ? '<button data-reload>Reload and review</button>' : ''}</div>` : ''}${content}</main></div>
    <footer><p>${catalog.tickets.length} tickets across ${catalog.categories.length} areas. <a href="#source/${backlog?.id ?? ''}">What the ticket statuses mean.</a></p><button class="refresh-button" data-reload>Refresh documents</button></footer>`;
  app.querySelector('.category-index')?.addEventListener('toggle', (e) => {
    mobileAreasOpen = (e.currentTarget as HTMLDetailsElement).open;
  });
  if (focused) {
    const control = document.getElementById(focused);
    control?.focus({ preventScroll: true });
    if (
      control instanceof HTMLInputElement &&
      selection !== null &&
      control.type === 'search'
    )
      control.setSelectionRange(selection, selection);
  }
}
async function load(refresh = false): Promise<void> {
  if (saving) return;
  try {
    const response = await fetch('/api/tracker');
    const result = (await response.json().catch(() => {
      throw new Error(
        'The project documents could not be loaded. Check that the local tracker service is running, then retry.',
      );
    })) as TrackerCatalog & {
      error?: string;
    };
    if (!response.ok)
      throw new Error(
        typeof result.error === 'string'
          ? result.error
          : 'The project documents could not be loaded.',
      );
    catalog = result;
    if (!location.hash) history.replaceState(null, '', '#category/E06');
    const r = route();
    if (r.type === 'category' && catalog.categories.some((c) => c.id === r.id))
      selectedCategory = r.id;
    if (r.type === 'ticket')
      selectedCategory =
        catalog.tickets.find((t) => t.id === r.id)?.categoryId ??
        selectedCategory;
    sourceCache.clear();
    sourceError = '';
    if (refresh) {
      notice = 'Documents reloaded. Review your draft before recording again.';
      actionError = '';
      conflict = false;
    }
    render();
  } catch (error) {
    const reason =
      error instanceof Error
        ? error.message
        : 'Unable to load project documents.';
    if (catalog) {
      actionError = `${reason} Your draft is retained. Repair the documents if needed, then reload and review.`;
      conflict = true;
      render();
    } else
      app.innerHTML = `<main id="content" tabindex="-1" class="error-page"><h1>Project ledger</h1><p id="action-error" tabindex="-1" role="alert">${esc(reason)} Repair the documents if needed, then retry.</p><button data-reload>Retry loading</button></main>`;
    focusError();
  }
}
function focusError(): void {
  const summary = document.getElementById('action-error');
  summary?.focus({ preventScroll: true });
  summary?.scrollIntoView({ block: 'start' });
}
async function save(targetId: string, kind: TrackerActionKind): Promise<void> {
  if (saving || conflict) return;
  const d = draft(targetId);
  if (kind === 'accept-proposal' && !d.value) {
    actionError = 'Choose an option before recording your decision.';
    render();
    focusError();
    return;
  }
  if (['note', 'request-revision'].includes(kind) && !d.note.trim()) {
    actionError = 'Add a note before saving this action.';
    render();
    focusError();
    return;
  }
  saving = true;
  actionError = '';
  notice = '';
  render();
  try {
    const response = await fetch('/api/tracker/actions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-tracker-token': catalog.csrfToken ?? '',
      },
      body: JSON.stringify({
        targetId,
        kind,
        value: kind === 'accept-proposal' ? d.value : '',
        note: d.note,
        expectedRevision: catalog.revision,
      }),
    });
    const result = (await response.json()) as TrackerCatalog & {
      error?: string;
    };
    if (!response.ok) {
      actionError =
        result.error ??
        'This action could not be recorded. Review the information and retry.';
      conflict = [409, 403].includes(response.status);
    } else {
      catalog = result;
      sourceCache.clear();
      d.note = '';
      notice = `${kind === 'accept-proposal' ? 'Decision recorded' : kind === 'note' ? 'Note saved' : kind === 'request-revision' ? 'Revision request recorded' : 'Priority saved'} in docs/project-tracker/actions.md.`;
    }
  } catch {
    actionError =
      'The save result could not be confirmed. Reload and review History before retrying. Your draft is retained.';
    conflict = true;
  } finally {
    saving = false;
    render();
    if (actionError) focusError();
    if (notice)
      document.getElementById('save-notice')?.focus({ preventScroll: true });
  }
}
app.addEventListener('input', (event) => {
  const control = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (control.dataset.draft) draft(control.dataset.draft).note = control.value;
  if (control.dataset.choice)
    draft(control.dataset.choice).value = control.value;
  if (control.id === 'ticket-search') {
    filter = control.value;
    render();
  }
  if (control.id === 'queue-search') {
    queueFilters.search = control.value;
    render();
  }
});
app.addEventListener('change', (event) => {
  const control = event.target as HTMLSelectElement;
  if (control.id === 'status-filter') {
    statusFilter = control.value;
    render();
  }
  if (control.id === 'queue-area' || control.id === 'queue-show') {
    queueFilters[control.id === 'queue-area' ? 'area' : 'show'] = control.value;
    render();
  }
});
app.addEventListener('submit', (event) => {
  const form = event.target as HTMLFormElement;
  event.preventDefault();
  if (form.dataset.proposalForm)
    void save(form.dataset.proposalForm, 'accept-proposal');
  if (form.dataset.noteForm) void save(form.dataset.noteForm, 'note');
});
app.addEventListener('click', (event) => {
  const target = (event.target as Element).closest<HTMLElement>('button,a');
  if (!target) return;
  if (target.hasAttribute('data-clear-queue')) {
    Object.assign(queueFilters, { search: '', area: '', show: 'open' });
    render();
    document.getElementById('queue-search')?.focus();
  }
  if (
    target instanceof HTMLAnchorElement &&
    /^#(ticket|followup)\//.test(target.hash)
  ) {
    if (route().type === 'queue') detailReturns.set(target.hash, '#queue');
    else if (['category', 'review', 'history'].includes(route().type))
      detailReturns.delete(target.hash);
  }
  if (target.dataset.category) {
    selectedCategory = target.dataset.category;
    filter = '';
    statusFilter = '';
    if (matchMedia('(max-width: 900px)').matches) mobileAreasOpen = false;
    if (location.hash === `#category/${selectedCategory}`) render();
    else location.hash = `category/${selectedCategory}`;
  }
  if (target.hasAttribute('data-reload')) void load(true);
  if (target.dataset.action && target.dataset.target)
    void save(
      target.dataset.target,
      target.dataset.action as TrackerActionKind,
    );
  if (target.dataset.retrySource) {
    sourceError = '';
    void loadSource(target.dataset.retrySource);
    render();
  }
  if (
    target instanceof HTMLAnchorElement &&
    target.hash.startsWith('#source/') &&
    route().type !== 'source'
  )
    sourceReturn = location.hash;
});
window.addEventListener('hashchange', () => {
  if (!catalog || location.hash === '#content') return;
  const r = route();
  if (r.type === 'category') {
    selectedCategory = r.id;
    filter = '';
    statusFilter = '';
  }
  if (r.type === 'ticket')
    selectedCategory =
      catalog.tickets.find((t) => t.id === r.id)?.categoryId ??
      selectedCategory;
  notice = '';
  if (!conflict) actionError = '';
  sourceError = '';
  render();
  const heading = app.querySelector<HTMLElement>('h1');
  document.getElementById('content')?.classList.add('page-change');
  heading?.focus({ preventScroll: true });
  if (matchMedia('(max-width: 900px)').matches)
    document.getElementById('content')?.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
});
document.querySelector('.skip-link')?.addEventListener('click', (event) => {
  event.preventDefault();
  const content = document.getElementById('content');
  content?.focus();
  content?.scrollIntoView({ block: 'start' });
});
matchMedia('(max-width: 900px)').addEventListener('change', (event) => {
  mobileAreasOpen = !event.matches;
  if (catalog) render();
});
void load();

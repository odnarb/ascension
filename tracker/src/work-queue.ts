import {
  buildWorkQueue,
  type WorkQueueItem,
} from '../../tools/tracker/work-queue';
import type { TrackerCatalog } from '../../tools/tracker/types';
import './work-queue.css';

export type QueueFilters = { search: string; area: string; show: string };
const escape = (value: unknown) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
const titleCase = (value: string) => value[0].toUpperCase() + value.slice(1);

export function renderWorkQueue(
  catalog: TrackerCatalog,
  filters: QueueFilters,
  areaNames: Record<string, string>,
  selectedCategory: string,
  disabled: boolean,
): string {
  const items = buildWorkQueue(catalog);
  const areaName = (item: WorkQueueItem) =>
    item.kind === 'followup'
      ? 'Critique follow-ups'
      : (areaNames[item.categoryId ?? ''] ?? item.categoryTitle);
  const open = items.filter((item) => !item.isComplete);
  const shown = items.filter(
    (item) =>
      (!filters.area ||
        (filters.area === 'followups'
          ? item.kind === 'followup'
          : item.categoryId === filters.area)) &&
      `${item.id} ${item.title} ${areaName(item)} ${item.reason} ${item.gates}`
        .toLowerCase()
        .includes(filters.search.trim().toLowerCase()) &&
      (filters.show === 'all' ||
        (filters.show === 'complete'
          ? item.isComplete
          : !item.isComplete &&
            (filters.show === 'open' ||
              (filters.show === 'waiting'
                ? item.isWaiting
                : item.group === filters.show)))),
  );
  const source = catalog.sources.find(
    (s) => s.path === 'docs/project-tracker/work-queue.md',
  );
  function row(item: WorkQueueItem): string {
    const status =
      item.kind === 'followup'
        ? item.requiresHuman
          ? 'Human feedback needed'
          : 'Open follow-up'
        : titleCase(item.statusClass);
    return `<article class="queue-row" data-queue-id="${escape(item.id)}" aria-labelledby="queue-title-${escape(item.id)}">
      <div class="queue-work"><h3 id="queue-title-${escape(item.id)}"><a href="#${item.kind}/${item.id}"><span class="ticket-id">${escape(item.id)}</span>${escape(item.title)}</a></h3><div class="queue-meta"><span>${escape(areaName(item))}</span><a href="#source/${escape(item.sourceId)}">Read source</a></div></div>
      <div class="queue-condition"><span class="badge ${item.statusClass}">${escape(status)}</span><p>${escape(item.reason)}</p>${!item.isComplete && item.gates ? `<details class="queue-requirements"><summary>Source requirements</summary><p>${escape(item.gates)}</p></details>` : ''}</div>
      <div class="queue-actions">${item.isComplete ? '<span class="muted">Work delivered</span>' : `<button id="queue-next-${item.id}" data-action="prioritize" data-target="${item.id}" ${disabled || item.group === 'next' ? 'disabled' : ''}>${item.group === 'next' ? 'Prioritized next' : 'Prioritize next'}</button><button id="queue-defer-${item.id}" data-action="defer" data-target="${item.id}" ${disabled || item.group === 'deferred' ? 'disabled' : ''}>${item.group === 'deferred' ? 'Deferred' : 'Defer'}</button>`}</div>
    </article>`;
  }
  const sections = [
    ['next', 'Prioritized next'],
    ['open', 'Other open work'],
    ['deferred', 'Deferred'],
    ['complete', 'Completed'],
  ]
    .map(([group, label]) => {
      const rows = shown.filter((item) => item.group === group);
      return !rows.length
        ? ''
        : `<section class="queue-group" aria-labelledby="queue-group-${group}"><div class="queue-group-heading"><h2 id="queue-group-${group}">${label}</h2><span>${rows.length} ${rows.length === 1 ? 'item' : 'items'}</span></div>${rows.map(row).join('')}</section>`;
    })
    .join('');
  return `<header class="queue-heading"><div><h1 tabindex="-1">Work queue</h1><p>All project areas, in one place. Choose what comes next.</p></div><div class="queue-guide">${source ? `<a href="#source/${source.id}">How this list works</a>` : ''}<a href="#category/${selectedCategory}">Browse by category</a></div></header>
    <p class="queue-totals">${open.length} open items · ${open.filter((item) => item.group === 'next').length} prioritized next · ${items.length - open.length} completed</p>
    <div class="queue-filters"><label>Find work<input id="queue-search" type="search" value="${escape(filters.search)}" placeholder="Title, ID, area or requirement" /></label><label>Project area<select id="queue-area"><option value="">All areas</option>${catalog.categories.map((category) => `<option value="${category.id}" ${filters.area === category.id ? 'selected' : ''}>${escape(areaNames[category.id] ?? category.title)}</option>`).join('')}<option value="followups" ${filters.area === 'followups' ? 'selected' : ''}>Critique follow-ups</option></select></label><label>Show<select id="queue-show">${[
      ['open', 'Open work'],
      ['next', 'Prioritized next'],
      ['waiting', 'Waiting or needs review'],
      ['deferred', 'Deferred'],
      ['complete', 'Completed'],
      ['all', 'Everything'],
    ]
      .map(
        ([value, label]) =>
          `<option value="${value}" ${filters.show === value ? 'selected' : ''}>${label}</option>`,
      )
      .join(
        '',
      )}</select></label><button id="queue-clear" data-clear-queue>Clear filters</button></div>
    <div class="queue-order"><p>Next choices lead. Items needing review or prerequisites follow other work in each group. Ties use ID.</p><p id="queue-results" role="status" aria-live="polite">Showing ${shown.length} of ${items.length} items${filters.show === 'open' ? ' · completed work hidden' : ''}.</p></div>
    ${!open.some((item) => item.group === 'next') && filters.show === 'open' && !filters.search && !filters.area ? '<p class="queue-empty-next">Nothing is marked Next yet. Use <strong>Prioritize next</strong> on a row to choose your next work.</p>' : ''}
    ${sections || '<div class="empty-state"><h2>No matching work</h2><p>Try another search or use Clear filters above to see all open work.</p></div>'}
    <p class="queue-footnote">Priorities are saved to <a href="#history">the dated Markdown history</a>. Delivery and requirements come from each source document. A priority change never marks work complete.</p>`;
}

import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import type { TrackerCatalog } from '../../tools/tracker/types';

// Large tests: real browser, local API, and uniquely isolated Markdown copies.
// Planning actions here must never modify the live project's action ledger.
const emptyLedger =
  '# Isolated browser-test actions\n\n| ID | Recorded at (UTC) | Target | Action | Value | Note | Actor | Origin | Source |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
const ledgerPath = 'docs/project-tracker/actions.md';
const completedTicketPath =
  'docs/backlog/tickets/t026-persist-independent-wildlife-territories-and-remains.md';
let liveLedger: string;
let liveCompletedTicket: string;

function fixturePath(testInfo: TestInfo, relative: string): string {
  const root = path.resolve(String(testInfo.config.metadata.trackerDocsRoot));
  if (
    path.dirname(root).toLowerCase() !== path.resolve(tmpdir()).toLowerCase() ||
    !/^ascension-tracker-e2e-[a-f\d-]{36}$/.test(path.basename(root))
  ) {
    throw new Error(
      'Refusing to modify anything except the isolated E2E fixture.',
    );
  }
  const destination = path.resolve(root, relative);
  if (!destination.startsWith(`${root}${path.sep}`))
    throw new Error('Fixture path escapes the temporary project.');
  return destination;
}

async function catalog(page: Page): Promise<TrackerCatalog> {
  return (await (
    await page.request.get('/api/tracker')
  ).json()) as TrackerCatalog;
}

function row(page: Page, id: string) {
  return page.locator(`article[data-queue-id="${id}"]`);
}

async function openQueue(page: Page) {
  await page.goto('/#queue');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Work queue', exact: true }),
  ).toBeVisible();
}

async function savePriority(
  page: Page,
  id: string,
  action: 'Prioritize next' | 'Defer',
) {
  await row(page, id)
    .getByRole('button', { name: action, exact: true })
    .click();
  await expect(page.locator('#save-notice')).toContainText(
    'Priority saved in docs/project-tracker/actions.md.',
  );
}

test.beforeAll(async () => {
  liveLedger = await readFile(ledgerPath, 'utf8');
  liveCompletedTicket = await readFile(completedTicketPath, 'utf8');
});

test.beforeEach(async () => {
  await writeFile(fixturePath(test.info(), ledgerPath), emptyLedger);
  await writeFile(
    fixturePath(test.info(), completedTicketPath),
    liveCompletedTicket,
  );
});

test.afterEach(async () => {
  await writeFile(
    fixturePath(test.info(), completedTicketPath),
    liveCompletedTicket,
  );
});

test.afterAll(async () => {
  expect(await readFile(ledgerPath, 'utf8')).toBe(liveLedger);
  expect(await readFile(completedTicketPath, 'utf8')).toBe(liveCompletedTicket);
});

test('work queue consolidates open areas and human follow-ups with source and return navigation', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Work queue', exact: true }).click();
  await expect(page).toHaveURL(/#queue$/);
  const model = await catalog(page);
  const openTickets = model.tickets.filter(
    (entry) => entry.statusClass !== 'complete',
  );
  expect(
    new Set(openTickets.map((entry) => entry.categoryId)).size,
  ).toBeGreaterThan(1);
  await expect(page.locator('article[data-queue-id]')).toHaveCount(
    openTickets.length + model.followups.length,
  );
  for (const ticket of openTickets)
    await expect(row(page, ticket.id)).toHaveCount(1);
  await expect(row(page, 'T026')).toHaveCount(0);
  await expect(row(page, 'T027')).toContainText(/blocked/i);
  await expect(row(page, 'T027')).toContainText('W03');
  await row(page, 'T027')
    .getByText('Source requirements', { exact: true })
    .click();
  await expect(row(page, 'T027').getByText(/^W03 must settle/)).toBeVisible();
  await expect(row(page, 'F04')).toContainText(/human|play feedback/i);

  await page
    .getByRole('combobox', { name: 'Project area', exact: true })
    .selectOption('E05');
  await page.getByLabel('Find work', { exact: true }).fill('T027');
  const filteredIds = await page
    .locator('article[data-queue-id]')
    .evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-queue-id')),
    );
  await row(page, 'T027').getByRole('link', { name: /T027/ }).click();
  await expect(page).toHaveURL(/#ticket\/T027$/);
  await page
    .getByRole('link', { name: 'Back to work queue', exact: true })
    .click();
  await expect(
    page.getByRole('combobox', { name: 'Project area', exact: true }),
  ).toHaveValue('E05');
  await expect(page.getByLabel('Find work', { exact: true })).toHaveValue(
    'T027',
  );
  expect(
    await page
      .locator('article[data-queue-id]')
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute('data-queue-id')),
      ),
  ).toEqual(filteredIds);
  await row(page, 'T027')
    .getByRole('link', { name: 'Read source', exact: true })
    .click();
  await expect(page).toHaveURL(/#source\//);
  await expect(page.locator('.markdown-document')).toContainText(
    'Keep wildlife and respawns in safe places',
  );
  await page
    .getByRole('link', { name: 'Back to work queue', exact: true })
    .click();
  await expect(page.getByLabel('Find work', { exact: true })).toHaveValue(
    'T027',
  );
  await page
    .getByRole('button', { name: 'Clear filters', exact: true })
    .click();
  await row(page, 'F04')
    .getByRole('link', { name: /Gather first human play feedback/ })
    .click();
  await expect(page).toHaveURL(/#followup\/F04$/);
  await page
    .getByRole('link', { name: 'Back to work queue', exact: true })
    .click();
  await expect(row(page, 'F04')).toBeVisible();
});

test('queue priority and deferral survive reload in Markdown without changing delivery status', async ({
  page,
}, testInfo) => {
  await openQueue(page);
  const before = await catalog(page);
  expect(
    before.tickets.find((entry) => entry.id === 'T002')?.statusClass,
  ).not.toBe('complete');
  await savePriority(page, 'T027', 'Prioritize next');
  await expect(
    page.getByRole('heading', { name: 'Prioritized next', exact: true }),
  ).toBeVisible();
  await expect(page.locator('article[data-queue-id]').first()).toHaveAttribute(
    'data-queue-id',
    'T027',
  );
  await expect(row(page, 'T027')).toContainText(/blocked/i);
  await savePriority(page, 'T002', 'Defer');
  await expect(row(page, 'T002')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Deferred', exact: true }),
  ).toBeVisible();
  await expect(page.locator('article[data-queue-id]').last()).toHaveAttribute(
    'data-queue-id',
    'T002',
  );
  await page.reload();
  await expect(page.locator('article[data-queue-id]').first()).toHaveAttribute(
    'data-queue-id',
    'T027',
  );
  await page
    .getByRole('combobox', { name: 'Show', exact: true })
    .selectOption('deferred');
  await expect(row(page, 'T002')).toBeVisible();
  await expect(page.locator('article[data-queue-id]')).toHaveCount(1);

  const after = await catalog(page);
  expect(
    after.history.map((entry) => [entry.targetId, entry.kind, entry.actor]),
  ).toEqual([
    ['T027', 'prioritize', 'User'],
    ['T002', 'defer', 'User'],
  ]);
  for (const id of ['T027', 'T002']) {
    expect(after.tickets.find((entry) => entry.id === id)?.status).toBe(
      before.tickets.find((entry) => entry.id === id)?.status,
    );
  }
  const ledger = await readFile(fixturePath(testInfo, ledgerPath), 'utf8');
  expect(ledger).toMatch(/T027\s*\|\s*prioritize/);
  expect(ledger).toMatch(/T002\s*\|\s*defer/);
  await page
    .getByRole('combobox', { name: 'Show', exact: true })
    .selectOption('next');
  await expect(page.locator('article[data-queue-id]')).toHaveCount(1);
  await expect(row(page, 'T027')).toBeVisible();
});

test('source completion overrides a stale saved priority', async ({
  page,
}, testInfo) => {
  const fixture = fixturePath(testInfo, completedTicketPath);
  const queued = liveCompletedTicket.replace(
    /^- \*\*Status:\*\* .+$/m,
    '- **Status:** Queued — isolated completion transition',
  );
  expect(queued).not.toBe(liveCompletedTicket);
  await writeFile(fixture, queued);
  await openQueue(page);
  await savePriority(page, 'T026', 'Prioritize next');
  await expect(page.locator('article[data-queue-id]').first()).toHaveAttribute(
    'data-queue-id',
    'T026',
  );
  await writeFile(fixture, liveCompletedTicket);
  await page
    .getByRole('button', { name: 'Refresh documents', exact: true })
    .click();
  await expect(row(page, 'T026')).toHaveCount(0);
  await page
    .getByRole('combobox', { name: 'Show', exact: true })
    .selectOption('complete');
  await expect(row(page, 'T026')).toContainText(/complete/i);
  await expect(row(page, 'T026').getByRole('button')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Prioritized next', exact: true }),
  ).toHaveCount(0);
  const after = await catalog(page);
  expect(after.tickets.find((entry) => entry.id === 'T026')).toMatchObject({
    statusClass: 'complete',
    state: { priority: 'next' },
  });
});

test('search, area and waiting filters combine and reset from an empty result', async ({
  page,
}) => {
  await openQueue(page);
  await page
    .getByRole('combobox', { name: 'Show', exact: true })
    .selectOption('waiting');
  await expect(row(page, 'T027')).toBeVisible();
  await expect(row(page, 'F04')).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Project area', exact: true })
    .selectOption('followups');
  await expect(page.locator('article[data-queue-id]')).toHaveCount(1);
  await expect(row(page, 'F04')).toBeVisible();
  await page
    .getByLabel('Find work', { exact: true })
    .fill('no such ticket xyz');
  await expect(page.locator('article[data-queue-id]')).toHaveCount(0);
  await expect(page.getByRole('main')).toContainText(/no .*match/i);
  await page
    .getByRole('button', { name: 'Clear filters', exact: true })
    .click();
  await expect(page.getByLabel('Find work', { exact: true })).toHaveValue('');
  await expect(
    page.getByRole('combobox', { name: 'Project area', exact: true }),
  ).toHaveValue('');
  await expect(
    page.getByRole('combobox', { name: 'Show', exact: true }),
  ).toHaveValue('open');
  await expect(row(page, 'T027')).toBeVisible();
  await expect(row(page, 'F04')).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Show', exact: true })
    .selectOption('all');
  const model = await catalog(page);
  await expect(page.locator('article[data-queue-id]')).toHaveCount(
    model.tickets.length + model.followups.length,
  );
  await expect(row(page, 'T026')).toBeVisible();
});

test('queue stays readable and keyboard-operable at desktop, compact desktop and mobile widths', async ({
  page,
}) => {
  await openQueue(page);
  await page.screenshot({ path: 'test-results/work-queue-overview-1440.png' });
  for (const width of [1440, 1100, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page
      .getByRole('combobox', { name: 'Project area', exact: true })
      .selectOption('E05');
    await page.getByLabel('Find work', { exact: true }).focus();
    await expect(page.getByLabel('Find work', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Find work', { exact: true })).toHaveCSS(
      'outline-style',
      'solid',
    );
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('combobox', { name: 'Project area', exact: true }),
    ).toBeFocused();
    for (const control of [
      page.getByLabel('Find work', { exact: true }),
      page.getByRole('combobox', { name: 'Project area', exact: true }),
      page.getByRole('combobox', { name: 'Show', exact: true }),
      row(page, 'T027').getByRole('button', {
        name: 'Prioritize next',
        exact: true,
      }),
    ]) {
      const box = await control.boundingBox();
      expect(box, `Visible control bounds at ${width}px`).not.toBeNull();
      expect(
        box!.height,
        `Touch target height at ${width}px`,
      ).toBeGreaterThanOrEqual(44);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/work-queue-${width}.png`,
      fullPage: true,
    });
  }
  await row(page, 'T027').getByRole('link', { name: /T027/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#ticket\/T027$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page
    .getByRole('link', { name: 'Back to work queue', exact: true })
    .click();
  await expect(
    page.getByRole('combobox', { name: 'Project area', exact: true }),
  ).toHaveValue('E05');
});

import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import type { TrackerCatalog } from '../../tools/tracker/types';

// Large tests: real browser + local Vite/API + temporary Markdown documents.
// These verify navigation and persistence, not human playtesting or usability.
const emptyLedger =
  '# Isolated browser-test actions\n\n| ID | Recorded at (UTC) | Target | Action | Value | Note | Actor | Origin | Source |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
const categories = [
  'Save & continuity',
  'Homestead & time',
  'Trade & equipment',
  'World & travel',
  'Wildlife & residents',
  'Campaign & lineage',
  'Responsibility & ascension',
  'Pursuit & restoration',
  'Appearance & animation',
];
let originalLedger: string;
let originalDecisionSource: string;
let originalCatalog: string;
let originalTradeTicket: string;
let regressionCatalog: string;
const tradeTicketPath =
  'docs/backlog/tickets/t012-build-quantity-trade-dialogs-with-stable-focus.md';

function fixturePath(testInfo: TestInfo, relative: string): string {
  const root = String(testInfo.config.metadata.trackerDocsRoot);
  if (
    path.dirname(path.resolve(root)).toLowerCase() !==
      path.resolve(tmpdir()).toLowerCase() ||
    !/^ascension-tracker-e2e-[a-f\d-]{36}$/.test(path.basename(root))
  ) {
    throw new Error(
      'Refusing to modify anything except the isolated E2E fixture.',
    );
  }
  const destination = path.resolve(root, relative);
  if (!destination.startsWith(`${path.resolve(root)}${path.sep}`)) {
    throw new Error('Fixture path escapes the temporary project.');
  }
  return destination;
}

async function catalog(page: Page): Promise<TrackerCatalog> {
  return (await (
    await page.request.get('/api/tracker')
  ).json()) as TrackerCatalog;
}

async function openDecisions(page: Page) {
  await page.goto('/#decisions');
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeVisible();
}

async function useFrozenDecisionFixture(
  testInfo: TestInfo,
  blockedTradeTicket = false,
) {
  // Historical B05 behavior remains a regression case after canonical policy
  // resolves it. Never resurrect the proposal in the real project catalog.
  await writeFile(
    fixturePath(testInfo, 'docs/project-tracker/catalog.md'),
    regressionCatalog,
  );
  if (blockedTradeTicket) {
    const blocked = originalTradeTicket.replace(
      /^- \*\*Status:\*\* .+$/m,
      '- **Status:** Blocked — isolated approval-versus-delivery fixture',
    );
    if (blocked === originalTradeTicket)
      throw new Error(
        'The isolated T012 fixture needs a canonical status line.',
      );
    await writeFile(fixturePath(testInfo, tradeTicketPath), blocked);
  }
}

async function restoreSourceFixtures(testInfo: TestInfo) {
  for (const [relative, original] of [
    ['docs/open-decisions.md', originalDecisionSource],
    ['docs/project-tracker/catalog.md', originalCatalog],
    [tradeTicketPath, originalTradeTicket],
  ]) {
    await writeFile(fixturePath(testInfo, relative), original);
  }
}

async function expectFocusedError(page: Page, message: string) {
  const error = page.getByRole('alert');
  await expect(error).toContainText(message);
  await expect(error).toBeFocused();
  await expect(error).toBeInViewport({ ratio: 1 });
}

test.beforeAll(async () => {
  originalLedger = await readFile('docs/project-tracker/actions.md', 'utf8');
  originalDecisionSource = await readFile('docs/open-decisions.md', 'utf8');
  originalCatalog = await readFile('docs/project-tracker/catalog.md', 'utf8');
  originalTradeTicket = await readFile(tradeTicketPath, 'utf8');
  regressionCatalog = await readFile(
    'tests/fixtures/tracker-catalog.md',
    'utf8',
  );
});

test.beforeEach(async () => {
  const testInfo = test.info();
  await writeFile(
    fixturePath(testInfo, 'docs/project-tracker/actions.md'),
    emptyLedger,
  );
  await restoreSourceFixtures(testInfo);
});

test.afterEach(async () => {
  await restoreSourceFixtures(test.info());
});

test.afterAll(async () => {
  expect(await readFile('docs/project-tracker/actions.md', 'utf8')).toBe(
    originalLedger,
  );
  expect(await readFile('docs/open-decisions.md', 'utf8')).toBe(
    originalDecisionSource,
  );
  expect(await readFile('docs/project-tracker/catalog.md', 'utf8')).toBe(
    originalCatalog,
  );
  expect(await readFile(tradeTicketPath, 'utf8')).toBe(originalTradeTicket);
});

test('all nine areas drill into source-owned tickets without confusing review and completion', async ({
  page,
}) => {
  await page.goto('/');
  const model = await catalog(page);
  expect(model.categories).toHaveLength(9);
  expect(model.tickets).toHaveLength(62);
  for (const name of categories) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  }
  await page.screenshot({
    path: 'test-results/tracker-desktop.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Trade & equipment', exact: true })
    .click();
  await expect(page).toHaveURL(/#category\/E03$/);
  const tradeTicket = model.tickets.find((ticket) => ticket.id === 'T012');
  expect(tradeTicket).toBeDefined();
  // Navigation follows today's copied source, including legitimately completed
  // tickets; only the approval regression below injects a blocked T012.
  await page.getByRole('link', { name: /T012/ }).click();
  await expect(page).toHaveURL(/#ticket\/T012$/);
  await expect(
    page.getByRole('heading', { level: 1, name: /^T012:/ }),
  ).toBeVisible();
  await expect(
    page.getByText(tradeTicket!.status, { exact: false }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Read source', exact: true }).click();
  await expect(page).toHaveURL(/#source\//);
  await expect(
    page
      .getByRole('heading', {
        name: `T012: ${tradeTicket!.title}`,
        exact: true,
      })
      .first(),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#ticket\/T012$/);
  await page.getByRole('link', { name: 'Review notes', exact: true }).click();
  await expect(
    page.getByText(/human.*(?:pending|not played)/i).first(),
  ).toBeVisible();
  await page.goto('/#ticket/T002');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(
      page.getByRole('heading', { name: 'What to do', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'What works today', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Done when', exact: true }),
    ).toBeVisible();
    await expect(page.locator('.acceptance-list li')).toHaveCount(3);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/ticket-copy-${width}.png`,
      fullPage: true,
    });
  }
});

test('decision persists to Markdown with attribution and text-safe notes while delivery stays blocked', async ({
  page,
}, testInfo) => {
  await useFrozenDecisionFixture(testInfo, true);
  const note =
    '<img src=x onerror="window.trackerInjected=true"> | retain focus\nUser review note';
  await openDecisions(page);
  await page.getByRole('radio', { name: /^Keep disabled rows/ }).check();
  await page
    .getByRole('textbox', { name: 'Decision note', exact: true })
    .fill(note);
  await page
    .getByRole('button', { name: 'Record decision', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText(
    'Decision recorded in docs/project-tracker/actions.md.',
  );
  await expect(
    page
      .getByText('Approved · specification update pending', { exact: false })
      .first(),
  ).toBeVisible();

  const after = await catalog(page);
  expect(after.history).toHaveLength(1);
  expect(after.history[0]).toMatchObject({
    targetId: 'B05',
    kind: 'accept-proposal',
    value: 'keep-disabled',
    actor: 'User',
    origin: 'Assistant recommendation',
    note,
  });
  expect(
    after.tickets.find((ticket) => ticket.id === 'T012')?.statusClass,
  ).toBe('blocked');
  const ledger = await readFile(
    fixturePath(testInfo, 'docs/project-tracker/actions.md'),
    'utf8',
  );
  expect(ledger).toContain('accept-proposal | keep-disabled');
  expect(ledger).toContain('&lt;img src=x');
  expect(ledger).toContain('&#124; retain focus&#10;User review note');
  expect(
    await readFile(fixturePath(testInfo, 'docs/open-decisions.md'), 'utf8'),
  ).toBe(originalDecisionSource);

  await page.getByRole('link', { name: 'History', exact: true }).click();
  await expect(page.getByText(note, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(note, { exact: true })).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(await page.evaluate(() => 'trackerInjected' in window)).toBe(false);
  await page.getByRole('link', { name: 'Decisions', exact: true }).click();
  await expect(
    page
      .getByText('Approved · specification update pending', { exact: false })
      .first(),
  ).toBeVisible();
});

test('stale writes retain the decision draft and require review before an explicit retry', async ({
  page,
}, testInfo) => {
  await useFrozenDecisionFixture(testInfo);
  const note = 'Keep this draft when another editor changes the source.';
  await openDecisions(page);
  await page.getByRole('radio', { name: /^Keep disabled rows/ }).check();
  await page
    .getByRole('textbox', { name: 'Decision note', exact: true })
    .fill(note);
  await appendFile(
    fixturePath(testInfo, 'docs/open-decisions.md'),
    '\n\nE2E external edit: review this change before retrying.\n',
  );
  await page
    .getByRole('button', { name: 'Record decision', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(/documentation changed/i);
  await expect(
    page.getByRole('textbox', { name: 'Decision note', exact: true }),
  ).toHaveValue(note);
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeChecked();
  expect((await catalog(page)).history).toHaveLength(0);

  await page
    .getByRole('button', { name: 'Reload and review', exact: true })
    .click();
  await expect(
    page.getByRole('textbox', { name: 'Decision note', exact: true }),
  ).toHaveValue(note);
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeChecked();
  expect((await catalog(page)).history).toHaveLength(0);
  await page
    .getByRole('button', { name: 'Record decision', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Decision recorded');
  expect((await catalog(page)).history).toHaveLength(1);
});

test('keyboard navigation reaches decisions and source text cannot execute HTML', async ({
  page,
}, testInfo) => {
  await useFrozenDecisionFixture(testInfo);
  const hostile = '<script>window.trackerInjected=true</script>';
  await appendFile(
    fixturePath(testInfo, 'docs/open-decisions.md'),
    `\n\n${hostile}\n`,
  );
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Skip to content', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'Decisions', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#decisions$/);
  await page
    .getByRole('link', { name: 'Read proposal source', exact: true })
    .first()
    .focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#source\//);
  await expect(page.getByText(hostile, { exact: false })).toBeVisible();
  expect(await page.evaluate(() => 'trackerInjected' in window)).toBe(false);
  await page.goBack();
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeVisible();
  const refresh = page.getByRole('button', {
    name: 'Refresh documents',
    exact: true,
  });
  await refresh.focus();
  await expect(refresh).toHaveCSS('outline-color', 'rgb(255, 224, 162)');
  await expect(refresh).toHaveCSS('outline-style', 'solid');
  await expect(refresh).toHaveCSS('outline-width', '3px');
});

test('mobile navigation and note recording stay usable without horizontal scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const areas = page.getByText('Project areas', { exact: true });
  const trade = page.getByRole('button', {
    name: 'Trade & equipment',
    exact: true,
  });
  if (!(await trade.isVisible())) await areas.click();
  await trade.click();
  await page.getByRole('link', { name: /T012/ }).click();
  await expect(page).toHaveURL(/#ticket\/T012$/);
  await page
    .getByLabel('Note', { exact: true })
    .fill('Mobile planning note: review trade quantities.');
  await page.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(page.getByRole('status')).toContainText(/recorded|saved/i);
  expect((await catalog(page)).history[0]).toMatchObject({
    targetId: 'T012',
    kind: 'note',
  });
  await page.getByRole('link', { name: 'History', exact: true }).click();
  await expect(
    page.getByText('Mobile planning note: review trade quantities.', {
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await page.screenshot({
    path: 'test-results/tracker-mobile.png',
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('refresh follows changed review metadata, ticket statuses, and removed follow-ups in Markdown', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const before = await catalog(page);
  const removedFollowup = before.followups[0];
  expect(removedFollowup).toBeDefined();
  const catalogPath = fixturePath(testInfo, 'docs/project-tracker/catalog.md');
  const replacements = [
    ['T001', 'Complete — fixture replacement after refresh'],
    ['T007', 'Blocked — fixture funding evidence'],
  ] as const;
  const originalFiles = new Map<string, string>();
  originalFiles.set(catalogPath, await readFile(catalogPath, 'utf8'));
  for (const [id] of replacements) {
    const ticket = before.tickets.find((entry) => entry.id === id)!;
    const source = before.sources.find(
      (entry) => entry.id === ticket.sourceId,
    )!;
    const ticketPath = fixturePath(testInfo, source.path);
    originalFiles.set(ticketPath, await readFile(ticketPath, 'utf8'));
  }

  try {
    const changedCatalog = originalFiles
      .get(catalogPath)!
      .split(/\r?\n/)
      .filter((line) => line.split('|')[1]?.trim() !== removedFollowup.id)
      .map((line) => {
        const cells = line.split('|');
        if (cells[1]?.trim() === before.review.id) {
          cells[1] = ' U011 ';
          cells[2] = ' U011 fixture review ';
          cells[3] = ' 2026-09-27 ';
          return cells.join('|');
        }
        return line;
      })
      .join('\n');
    await writeFile(catalogPath, changedCatalog);
    for (const [id, replacement] of replacements) {
      const ticket = before.tickets.find((entry) => entry.id === id)!;
      const source = before.sources.find(
        (entry) => entry.id === ticket.sourceId,
      )!;
      const ticketPath = fixturePath(testInfo, source.path);
      await writeFile(
        ticketPath,
        originalFiles
          .get(ticketPath)!
          .replace(/^- \*\*Status:\*\* .+$/m, `- **Status:** ${replacement}`),
      );
    }

    await page
      .getByRole('button', { name: 'Refresh documents', exact: true })
      .click();
    const header = page.getByRole('banner');
    await expect(header).toContainText('U011 fixture review');
    await expect(header).toContainText(/(?:Sep(?:tember)?\s+27|2026-09-27)/);
    await expect(
      page.locator(`a[href="#followup/${removedFollowup.id}"]`),
    ).toHaveCount(0);

    await page.getByRole('link', { name: 'Review notes', exact: true }).click();
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Review notes',
        exact: true,
      }),
    ).toBeVisible();
    const main = page.getByRole('main');
    await expect(main).toContainText('U011 fixture review');
    for (const [id, replacement] of replacements) {
      await expect(main.locator(`a[href="#ticket/${id}"]`)).toBeVisible();
      await expect(main).toContainText(replacement);
    }
    await expect(main).not.toContainText('T001 save fixtures are also ready');
    await expect(
      page.locator(`a[href="#followup/${removedFollowup.id}"]`),
    ).toHaveCount(0);
  } finally {
    for (const [file, content] of originalFiles) await writeFile(file, content);
  }
});

test('mobile keyboard validation and rejected saves focus visible errors and retain the note', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#ticket/T012');
  const save = page.getByRole('button', { name: 'Save note', exact: true });
  await save.focus();
  await page.keyboard.press('Enter');
  await expectFocusedError(page, 'Add a note before saving this action.');

  const note = 'Keep this mobile note after a rejected save.';
  const hostile =
    'Repair the ledger: <img src=x onerror="window.trackerInjected=true">';
  await page.getByRole('textbox', { name: 'Note', exact: true }).fill(note);
  await page.route(
    '**/api/tracker/actions',
    (route) =>
      route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ error: hostile, code: 'INVALID_LEDGER' }),
      }),
    { times: 1 },
  );
  await save.focus();
  await page.keyboard.press('Enter');
  await expectFocusedError(page, hostile);
  await page.screenshot({ path: '.impeccable/review/error-mobile.png' });
  console.log('Mobile save error geometry:', {
    bounds: await page.getByRole('alert').boundingBox(),
    viewport: page.viewportSize(),
  });
  await expect(
    page.getByRole('textbox', { name: 'Note', exact: true }),
  ).toHaveValue(note);
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(await page.evaluate(() => 'trackerInjected' in window)).toBe(false);
  expect((await catalog(page)).history).toHaveLength(0);
});

test('actionable load errors are retryable and refresh failures retain the decision draft', async ({
  page,
}, testInfo) => {
  await useFrozenDecisionFixture(testInfo);
  await page.setViewportSize({ width: 390, height: 844 });
  const initialError = 'The tracker catalog is missing its Proposals table.';
  await page.route(
    '**/api/tracker',
    (route) =>
      route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ error: initialError, code: 'INVALID_CATALOG' }),
      }),
    { times: 1 },
  );
  await page.goto('/');
  await expectFocusedError(page, initialError);
  const retry = page.getByRole('button', {
    name: 'Retry loading',
    exact: true,
  });
  await page.keyboard.press('Tab');
  await expect(retry).toBeFocused();
  await expect(retry).toHaveCSS('color', 'rgb(236, 230, 216)');
  await expect(retry).toHaveCSS('outline-color', 'rgb(255, 224, 162)');
  await expect(retry).toHaveCSS('outline-style', 'solid');
  const alertBounds = await page.getByRole('alert').boundingBox();
  const retryBounds = await retry.boundingBox();
  expect(
    retryBounds!.y - (alertBounds!.y + alertBounds!.height),
  ).toBeGreaterThanOrEqual(24);
  await page.screenshot({ path: '.impeccable/review/error-load.png' });
  console.log('Initial load error geometry:', {
    bounds: await page.getByRole('alert').boundingBox(),
    viewport: page.viewportSize(),
  });
  await retry.click();
  await expect(
    page.getByRole('link', { name: 'Decisions', exact: true }),
  ).toBeVisible();

  await page.route(
    '**/api/tracker',
    (route) =>
      route.fulfill({
        status: 500,
        contentType: 'text/html',
        body: '<html><h1>Upstream unavailable</h1></html>',
      }),
    { times: 1 },
  );
  await page.goto('/');
  await expectFocusedError(
    page,
    'The project documents could not be loaded. Check that the local tracker service is running, then retry.',
  );
  await expect(page.getByRole('main')).not.toContainText(
    /SyntaxError|Unexpected token|Upstream unavailable|<html>/i,
  );
  await page
    .getByRole('button', { name: 'Retry loading', exact: true })
    .click();
  await expect(
    page.getByRole('link', { name: 'Decisions', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Decisions', exact: true }).click();
  await page.getByRole('radio', { name: /^Keep disabled rows/ }).check();
  const note = 'Preserve this choice while repairing the documentation.';
  await page
    .getByRole('textbox', { name: 'Decision note', exact: true })
    .fill(note);

  const refreshError =
    'The tracker ledger has an invalid action. Restore or repair it before recording more actions.';
  await page.route(
    '**/api/tracker',
    (route) =>
      route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ error: refreshError, code: 'INVALID_LEDGER' }),
      }),
    { times: 1 },
  );
  await page
    .getByRole('button', { name: 'Refresh documents', exact: true })
    .click();
  await expectFocusedError(page, refreshError);
  await expect(
    page.getByRole('textbox', { name: 'Decision note', exact: true }),
  ).toHaveValue(note);
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeChecked();
  await expect(
    page.getByRole('button', { name: 'Record decision', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Reload and review', exact: true })
    .click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Record decision', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('textbox', { name: 'Decision note', exact: true }),
  ).toHaveValue(note);
  await expect(
    page.getByRole('radio', { name: /^Keep disabled rows/ }),
  ).toBeChecked();
  expect((await catalog(page)).history).toHaveLength(0);
});

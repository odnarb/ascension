import { expect, test, type Page } from '@playwright/test';
import {
  applyAction,
  newGame,
  parseSave,
  SAVE_KEY,
  type State,
} from '../../src/model';
import { AUREN_SITE, WORKS_SITE } from '../../src/encounters';
import { boarHome, fixtures } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large tests: explicitly prepared saves isolate readiness and menu contracts.
// Seed once before play; every subsequent change uses ordinary player controls.
// Reload therefore proves persistence rather than reapplying the test fixture.
async function seed(page: Page, initial: State) {
  initial.started = true;
  expect(parseSave(JSON.stringify(initial))).toEqual(initial);
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#modal-root')).toBeEmpty();
}

async function noHorizontalOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(2);
  if (await page.locator('.book-content').count()) {
    expect(
      await page
        .locator('.book-content')
        .evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(2);
  }
}

test('earned practice adds a quiet perk cue, opens the relevant skill, and retains the choice after reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame();
  initial.skills.gathering = 19;
  const tree = fixtures.find((fixture) => fixture.id === 'tree-28')!;
  Object.assign(initial.player, { x: tree.x - 0.9, y: tree.y });
  await seed(page, initial);
  const journal = page.locator('[data-command="legacy"]');
  await expect(page.locator('#journal-perk-cue')).toBeHidden();
  await journal.focus();
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await readState(page)).skills.gathering, {
      timeout: 12000,
    })
    .toBe(22);
  await expect(page.locator('#journal-perk-cue')).toHaveText('1 perk ready');
  await expect(journal).toBeFocused();
  await expect(journal).toHaveAttribute(
    'aria-describedby',
    'journal-perk-status',
  );
  await expect(page.locator('#journal-perk-status')).toHaveText(
    '1 perk choice earned and unselected. 1 ready to select.',
  );
  await expect(page.locator('#modal-root')).toBeEmpty();
  expect((await readState(page)).mastery.selected).toEqual([]);
  await page.keyboard.press('J');
  await expect(page.locator('#journal-mastery-gathering')).toHaveText(
    'Choose perk',
  );
  await expect(page.locator('#perk-readiness-gathering')).toHaveText(
    '1 perk choice earned and unselected. 1 ready to select.',
  );
  await expect(page.locator('#journal-mastery-magic')).toHaveText('View perks');
  await page.locator('#journal-mastery-gathering').click();
  await expect(page.locator('#dialog-title')).toBeFocused();
  await expect(page.locator('#mastery-tab-gathering')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.mastery-summary')).toContainText(
    'Gathering · 22 XP',
  );
  await page.locator('#perk-forest-lore').click();
  await expect(page.locator('#perk-row-forest-lore')).toBeFocused();
  await expect(page.locator('#perk-reason-forest-lore')).toHaveText(
    'Selected · benefit active',
  );
  await expect(page.locator('#journal-perk-cue')).toBeHidden();
  await expect(page.locator('#mastery-readiness')).toHaveCount(0);
  await page.locator('#mastery-journal').click();
  await expect(page.locator('#journal-mastery-gathering')).toHaveText(
    'View perks',
  );
  await expect(page.locator('#perk-readiness-gathering')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const restored = await readState(page);
  expect(restored.skills.gathering).toBe(22);
  expect(restored.mastery.selected).toEqual(['forest-lore']);
  await expect(page.locator('#journal-perk-cue')).toBeHidden();
  await page.keyboard.press('J');
  await expect(page.locator('#journal-mastery-gathering')).toHaveText(
    'View perks',
  );
  expect(errors).toEqual([]);
});

test('maximum earned choices fit both desktop widths, explain prerequisites, and return after a free respec without healing', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame();
  for (const skill of Object.keys(initial.skills) as (keyof State['skills'])[])
    initial.skills[skill] = 60;
  initial.xp = 360;
  initial.player.hp = 67;
  initial.player.mana = 20;
  initial.player.stamina = 30;
  Object.assign(initial.player, { x: AUREN_SITE.x - 0.9, y: AUREN_SITE.y });
  await seed(page, initial);
  for (const [width, height] of [
    [900, 700],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('#journal-perk-cue')).toHaveText(
      '12 perks earned',
    );
    await expect(page.locator('#journal-perk-status')).toHaveText(
      '12 perk choices earned and unselected. 6 ready to select.',
    );
    await expect(page.locator('#journal-perk-cue')).toBeInViewport({
      ratio: 1,
    });
    await expect(page.locator('[data-command="menu"]')).toBeInViewport({
      ratio: 1,
    });
    await noHorizontalOverflow(page);
    await page.screenshot({
      path: `test-results/perk-readiness-${width}-hud.png`,
    });
    await page.keyboard.press('J');
    await expect(page.locator('#perk-readiness-magic')).toHaveText(
      '2 perk choices earned and unselected. 1 ready to select. Select a 20-XP magic perk first.',
    );
    await noHorizontalOverflow(page);
    await expect(page.locator('#toast')).toHaveCSS('opacity', '0');
    await page.screenshot({
      path: `test-results/perk-readiness-${width}-journal.png`,
    });
    await page.keyboard.press('Escape');
  }
  await page.keyboard.press('J');
  await page.locator('#journal-mastery-magic').click();
  await expect(page.locator('#mastery-tab-magic')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('#mastery-readiness')).toHaveText(
    '2 perk choices earned and unselected. 1 ready to select. Select a 20-XP magic perk first.',
  );
  await expect(page.locator('#perk-winter-grip')).toBeDisabled();
  await expect(page.locator('#perk-reason-winter-grip')).toHaveText(
    'Select a 20-XP magic perk first.',
  );
  const before = await readState(page);
  await page.locator('#perk-deep-well').click();
  await expect(page.locator('#journal-perk-status')).toHaveText(
    '11 perk choices earned and unselected. 6 ready to select.',
  );
  await expect(page.locator('#mastery-readiness')).toHaveText(
    '1 perk choice earned and unselected. 1 ready to select.',
  );
  await expect(page.locator('#perk-winter-grip')).toBeEnabled();
  await expect(page.locator('.perk-tier').nth(1).locator('legend')).toHaveText(
    '60 skill XP',
  );
  expect((await readState(page)).player.mana).toBe(before.player.mana);
  await page.locator('#perk-winter-grip').click();
  await expect(page.locator('#journal-perk-status')).toHaveText(
    '10 perk choices earned and unselected. 5 ready to select.',
  );
  await expect(page.locator('#perk-reason-winter-grip')).toHaveText(
    'Selected · benefit active',
  );
  await expect(page.locator('#mastery-readiness')).toHaveCount(0);
  await page.locator('#mastery-tab-combat').click();
  await page.locator('#perk-steadfast').click();
  await expect(page.locator('#journal-perk-status')).toHaveText(
    '9 perk choices earned and unselected. 5 ready to select.',
  );
  const selected = await readState(page);
  expect(selected.player).toEqual(before.player);
  expect(selected.mastery.selected).toEqual([
    'deep-well',
    'winter-grip',
    'steadfast',
  ]);
  await page.locator('#respec-mastery').click();
  await expect(page.locator('#journal-perk-cue')).toHaveText('12 perks earned');
  await expect(page.locator('#journal-perk-status')).toHaveText(
    '12 perk choices earned and unselected. 6 ready to select.',
  );
  const refunded = await readState(page);
  expect(refunded.mastery.selected).toEqual([]);
  expect(refunded.player).toEqual(before.player);
  expect(refunded.skills).toEqual(before.skills);
  expect(refunded.xp).toBe(before.xp);
  await expect(page.locator('#respec-mastery')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('campaign location keeps the earned cue honest and explains why selections must wait for home', async ({
  page,
}) => {
  let initial = newGame();
  initial.skills.combat = 20;
  initial.campaign.defeatedBosses = ['woodland-anchor'];
  initial.campaign.liberatedRegions = ['woodland-approach'];
  initial.campaign.veyrWeakening = 1;
  initial.campaign.regionalBoss.hp = 0;
  Object.assign(initial.player, WORKS_SITE);
  initial = applyAction(initial, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  }).state;
  await seed(page, initial);
  await expect(page.locator('#journal-perk-cue')).toHaveText('1 perk earned');
  expect((await readState(page)).mastery.selected).toEqual([]);
  await page.keyboard.press('J');
  await expect(page.locator('#journal-mastery-combat')).toHaveText(
    'View perks',
  );
  await expect(page.locator('#perk-readiness-combat')).toHaveText(
    '1 perk choice earned and unselected. Return home or clear this refuge to select earned perks.',
  );
  const paused = await readState(page);
  await page.waitForTimeout(200);
  const stillPaused = await readState(page);
  expect(stillPaused.clock).toBe(paused.clock);
  expect(stillPaused.player).toEqual(paused.player);
  expect(stillPaused.journey.encounter).toEqual(paused.journey.encounter);
  await page.locator('#journal-mastery-combat').click();
  await expect(page.locator('#mastery-readiness')).toHaveText(
    '1 perk choice earned and unselected. Return home or clear this refuge to select earned perks.',
  );
  await expect(page.locator('#perk-steadfast')).toBeDisabled();
  await expect(page.locator('#perk-measured-strikes')).toBeDisabled();
  await expect(page.locator('#perk-reason-steadfast')).toHaveText(
    'Return home or clear this refuge to select earned perks.',
  );
  expect((await readState(page)).mastery.selected).toEqual([]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('E');
  await expect(page.locator('#withdraw-encounter')).toBeVisible();
  await page.locator('#withdraw-encounter').click();
  await expect(page.locator('#journal-perk-cue')).toHaveText('1 perk ready');
  expect((await readState(page)).journey.location).toBe('home');
});

test('nearby threats preserve the earned choice without offering an unsafe selection', async ({
  page,
}) => {
  const initial = newGame();
  initial.skills.combat = 20;
  Object.assign(initial.player, { x: boarHome.x - 2.7, y: boarHome.y });
  await seed(page, initial);
  await expect(page.locator('#journal-perk-cue')).toHaveText('1 perk earned');
  await page.keyboard.press('J');
  await expect(page.locator('#journal-mastery-combat')).toHaveText(
    'View perks',
  );
  await expect(page.locator('#perk-readiness-combat')).toHaveText(
    '1 perk choice earned and unselected. Move away from nearby threats to change mastery.',
  );
  await page.locator('#journal-mastery-combat').click();
  await expect(page.locator('#mastery-readiness')).toHaveText(
    '1 perk choice earned and unselected. Move away from nearby threats to change mastery.',
  );
  await expect(page.locator('#perk-steadfast')).toBeDisabled();
  await expect(page.locator('#perk-measured-strikes')).toBeDisabled();
  await expect(page.locator('#perk-reason-steadfast')).toHaveText(
    'Move away from nearby threats to change mastery.',
  );
  expect((await readState(page)).mastery.selected).toEqual([]);
});

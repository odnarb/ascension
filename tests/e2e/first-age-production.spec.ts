import { expect, test, type Page } from '@playwright/test';
import { createEquipment } from '../../src/equipment';
import { MAX_RESOURCE_COUNT } from '../../src/inventory-capacity';
import { newGame, parseSave, SAVE_KEY, type State } from '../../src/model';
import { fixtures } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large: prepared, validated saves isolate the technical inventory boundary.
// E, crafting and food buttons perform every action after setup; no live state
// mutations, remote services or earned-campaign claims are involved.
async function seed(page: Page, state: State) {
  state.started = true;
  const raw = JSON.stringify(state);
  expect(parseSave(raw)).toEqual(state);
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw,
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

function productionState(s: State) {
  return {
    inventory: s.inventory,
    equipment: s.equipment,
    equipmentSlots: s.equipmentSlots,
    nextEquipmentId: s.nextEquipmentId,
    xp: s.xp,
    skills: s.skills,
    greatness: s.greatness,
    resources: s.resources,
    villageFood: s.civ.food,
  };
}

async function saveAndReload(page: Page, expected: State) {
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  expect(raw).not.toBeNull();
  expect(productionState(parseSave(raw!))).toEqual(productionState(expected));
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect(productionState(await readState(page))).toEqual(
    productionState(expected),
  );
}

async function handcraft(page: Page, recipeId: string) {
  await page.keyboard.press('B');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#handcraft').click();
  await page.locator(`[data-recipe="${recipeId}"]`).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
}

async function gatheringView(page: Page, id: string) {
  return page.evaluate(async (id) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    return {
      active: scene.activeGather?.id ?? null,
      depleted: scene.fixtureImages.get(id)?.getData('depleted') === true,
      indicator: scene.gatherIndicator.visible,
    };
  }, id);
}

test('a full timber stack keeps its tree and tool intact, then handcrafting makes room for a saved harvest', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const s = newGame();
  const tree = fixtures.find((f) => f.kind === 'tree')!;
  Object.assign(s.player, { x: tree.x - 0.9, y: tree.y });
  const axe = createEquipment(s, 'stone-axe');
  s.equipmentSlots.rightHand = axe.uid;
  s.rightHand = 'axe';
  s.inventory.wood = MAX_RESOURCE_COUNT - 1;
  await seed(page, s);
  const before = productionState(await readState(page));
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await gatheringView(page, tree.id)).active)
    .toBe(tree.id);
  await expect(page.locator('#toast')).toContainText('Make room for timber', {
    timeout: 15_000,
  });
  expect(await gatheringView(page, tree.id)).toEqual({
    active: null,
    depleted: false,
    indicator: false,
  });
  expect(productionState(await readState(page))).toEqual(before);

  // An ordinary two-timber club recipe creates exactly three free stack slots.
  await handcraft(page, 'wooden-club');
  const afterCraft = await readState(page);
  expect(afterCraft.inventory.wood).toBe(MAX_RESOURCE_COUNT - 3);
  expect(afterCraft.skills.crafting).toBe(5);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await readState(page)).inventory.wood, {
      timeout: 15_000,
    })
    .toBe(MAX_RESOURCE_COUNT);
  const gathered = await readState(page);
  expect(gathered.skills.gathering).toBe(3);
  expect(gathered.xp).toBe(afterCraft.xp + 4);
  expect(
    gathered.equipment.find((item) => item.uid === axe.uid)?.condition,
  ).toBe(99);
  expect(gathered.resources[tree.id]).toBeGreaterThan(gathered.clock);
  await expect
    .poll(async () => (await gatheringView(page, tree.id)).depleted)
    .toBe(true);
  await saveAndReload(page, gathered);
  expect((await gatheringView(page, tree.id)).depleted).toBe(true);
  expect(errors).toEqual([]);
});

test('a ripe field stays ready when grain cannot fit, then eating makes room for the whole saved crop', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const s = newGame();
  s.buildings = [{ id: 'field', kind: 'field', x: 23, y: 33, condition: 100 }];
  Object.assign(s.player, { x: 23, y: 31.5, stamina: 30 });
  s.inventory.grain = MAX_RESOURCE_COUNT - 3;
  await seed(page, s);
  await expect(page.locator('#context')).toContainText('Harvest grain');
  const before = productionState(await readState(page));
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText('Make room for grain');
  await expect(page.locator('#context')).toContainText('Harvest grain');
  expect(productionState(await readState(page))).toEqual(before);

  await page.keyboard.press('I');
  await page.locator('[data-item="grain"]').click();
  await page.locator('#eat-food').click();
  expect((await readState(page)).inventory.grain).toBe(MAX_RESOURCE_COUNT - 4);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await readState(page)).inventory.grain)
    .toBe(MAX_RESOURCE_COUNT);
  const harvested = await readState(page);
  expect(harvested.skills.gathering).toBe(4);
  expect(harvested.skills.building).toBe(1);
  expect(harvested.civ.food).toBe(s.civ.food + 2);
  expect(harvested.resources['harvest:field']).toBeGreaterThan(harvested.clock);
  await expect(page.locator('#context')).toContainText('Grain growing');
  await page.keyboard.press('E');
  expect(productionState(await readState(page))).toEqual(
    productionState(harvested),
  );
  await saveAndReload(page, harvested);
  await expect(page.locator('#context')).toContainText('Grain growing');
  expect(errors).toEqual([]);
});

test('the tanning recipe explains a full output stack and succeeds after handcrafting uses one strip', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const s = newGame();
  const rack = fixtures.find((f) => f.kind === 'tanningRack')!;
  Object.assign(s.player, { x: rack.x - 0.9, y: rack.y });
  s.inventory.hide = 1;
  s.inventory.leatherStrip = MAX_RESOURCE_COUNT - 3;
  s.inventory.stone = 2;
  s.inventory.wood = 1;
  await seed(page, s);
  const before = productionState(await readState(page));
  await page.keyboard.press('E');
  const strips = page.locator('[data-recipe="hideStrips"]');
  await expect(strips).toBeDisabled();
  await expect(strips).toContainText('Make room for leather strips');
  expect(productionState(await readState(page))).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();

  await handcraft(page, 'stone-axe');
  const afterCraft = await readState(page);
  expect(afterCraft.inventory.leatherStrip).toBe(MAX_RESOURCE_COUNT - 4);
  expect(afterCraft.skills.crafting).toBe(5);
  await page.keyboard.press('E');
  await expect(strips).toBeEnabled();
  await strips.click();
  const processed = await readState(page);
  expect(processed.inventory.hide).toBe(0);
  expect(processed.inventory.leatherStrip).toBe(MAX_RESOURCE_COUNT);
  expect(processed.inventory.wood).toBe(0);
  expect(processed.inventory.stone).toBe(0);
  expect(processed.skills.crafting).toBe(afterCraft.skills.crafting);
  expect(processed.xp).toBe(afterCraft.xp);
  await expect(strips).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await saveAndReload(page, processed);
  expect(errors).toEqual([]);
});

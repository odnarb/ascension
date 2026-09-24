import { test, expect, type Page } from '@playwright/test';
import {
  newGame,
  SAVE_KEY,
  CHECKPOINT_KEY,
  maxStamina,
  type State,
} from '../../src/model';
import { FIRST_REGIONAL_BOSS } from '../../src/campaign';
import { createEquipment } from '../../src/equipment';
import type { ItemId, Slot } from '../../src/items';

// Large tests: browser input drives combat and UI; state reads only observe it.
async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
}

async function seed(page: Page, initial: State) {
  initial.started = true;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

function preparedPlayer() {
  const initial = newGame('elf', 'Woodland Keeper');
  initial.player.x = 12;
  initial.player.y = 30.2;
  initial.leftHand = 'ember';
  delete initial.equipmentSlots.leftHand;
  const pieces: [ItemId, Slot][] = [
    ['iron-sword', 'rightHand'],
    ['iron-helmet', 'head'],
    ['iron-cuirass', 'chest'],
    ['iron-gauntlets', 'hands'],
    ['iron-greaves', 'legs'],
    ['iron-boots', 'feet'],
  ];
  for (const [itemId, slot] of pieces) {
    const piece = createEquipment(initial, itemId);
    piece.quality = 'Fine';
    initial.equipmentSlots[slot] = piece.uid;
  }
  return initial;
}

async function bossView(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const boss = scene.store.state.campaign.regionalBoss;
    const player = scene.store.state.player;
    const point = camera.matrix.transformPoint(
      (boss.x - boss.y) * 40 - camera.scrollX,
      (boss.x + boss.y) * 20 - 24 - camera.scrollY,
    );
    const rect = game.canvas.getBoundingClientRect();
    return {
      x: rect.left + point.x,
      y: rect.top + point.y,
      hp: boss.hp,
      distance: Math.hypot(boss.x - player.x, boss.y - player.y),
      cooldown: scene.cooldown,
      visible: scene.regionalBoss.image.visible,
      routeBlocked: scene.blockedAt(12, 35.2),
    };
  });
}

for (const hand of ['right', 'left'] as const) {
  test(`${hand === 'right' ? 'RMB melee' : 'LMB magic'} liberates the woodland once and persists across reload`, async ({
    page,
  }) => {
    test.setTimeout(65000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const initial = preparedPlayer();
    await seed(page, initial);
    expect((await state(page)).campaign.regionalBoss.hp).toBe(
      FIRST_REGIONAL_BOSS.maxHp,
    );
    expect((await bossView(page)).routeBlocked).toBe(true);
    await expect(page.locator('#context')).toContainText(/challenge/i);
    if (hand === 'right')
      await page.screenshot({ path: 'test-results/campaign-boss-world.png' });
    await page.keyboard.press('E');

    const deadline = Date.now() + 45000;
    while (
      (await state(page)).campaign.regionalBoss.hp > 0 &&
      Date.now() < deadline
    ) {
      const current = await state(page);
      expect(current.dead, 'Prepared player should survive the encounter').toBe(
        false,
      );
      const view = await bossView(page);
      if (
        view.distance < (hand === 'left' ? 3.5 : 1.45) &&
        view.cooldown === 0
      ) {
        await page.mouse.click(view.x, view.y, { button: hand });
      }
      await page.waitForTimeout(100);
    }

    const won = await state(page);
    expect(won.campaign.regionalBoss.hp).toBe(0);
    expect(won.campaign.defeatedBosses).toEqual([FIRST_REGIONAL_BOSS.id]);
    expect(won.campaign.liberatedRegions).toEqual([
      FIRST_REGIONAL_BOSS.regionId,
    ]);
    expect(won.campaign.veyrWeakening).toBe(1);
    expect(won.campaign.age).toBe('foundations');
    expect(won.campaign.pendingTransition).toBeNull();
    expect(won.name).toBe(initial.name);
    expect(won.generation).toBe(initial.generation);
    expect(maxStamina(won)).toBe(110);
    expect(won.inventory.coin).toBe(initial.inventory.coin + 20);
    expect(won.inventory.wood).toBe(initial.inventory.wood + 4);
    expect(won.inventory.iron).toBe(initial.inventory.iron + 2);
    expect((await bossView(page)).routeBlocked).toBe(false);
    expect((await bossView(page)).visible).toBe(false);
    if (hand === 'left') {
      expect(won.skills.magic).toBeGreaterThan(initial.skills.magic);
      expect(won.player.mana).toBeLessThan(initial.player.mana);
    } else {
      expect(won.skills.combat).toBeGreaterThan(initial.skills.combat);
      const sword = won.equipment.find((item) => item.itemId === 'iron-sword')!;
      expect(sword.condition).toBeLessThan(100);
    }

    if (hand === 'right')
      await page.screenshot({
        path: 'test-results/campaign-liberated-world.png',
      });
    await page.keyboard.press('J');
    await expect(page.getByRole('dialog')).toContainText(/liberated/i);
    await expect(page.getByRole('dialog')).toContainText(
      /guardian|mountain works/i,
    );
    await page.screenshot({
      path: `test-results/campaign-${hand}-victory.png`,
    });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    expect((await state(page)).campaign).toEqual(won.campaign);
    expect((await state(page)).inventory).toEqual(won.inventory);
    expect((await bossView(page)).visible).toBe(false);
    expect((await bossView(page)).routeBlocked).toBe(false);
    await page.keyboard.press('E');
    const view = await bossView(page);
    await page.mouse.click(view.x, view.y, { button: hand });
    expect((await state(page)).inventory).toEqual(won.inventory);
    expect((await state(page)).campaign.defeatedBosses).toEqual([
      FIRST_REGIONAL_BOSS.id,
    ]);
    expect(errors).toEqual([]);
  });
}

test('boss death reloads the living encounter checkpoint without succession', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame('human', 'Still Alden');
  initial.player.x = 12;
  initial.player.y = 30.2;
  initial.player.hp = 1;
  initial.children = [{ name: 'Rowan', sex: 'son', age: 20, alive: true }];
  await seed(page, initial);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await state(page)).dead, { timeout: 10000 })
    .toBe(true);
  await expect(page.getByRole('dialog')).not.toContainText(
    /Enter the Bronze Age|Continue as Rowan/,
  );
  await page
    .getByRole('button', { name: /retry.*checkpoint|reload.*checkpoint/i })
    .click();
  await expect.poll(async () => (await state(page)).dead).toBe(false);
  const restored = await state(page);
  expect(restored.name).toBe(initial.name);
  expect(restored.generation).toBe(initial.generation);
  expect(restored.children).toEqual(initial.children);
  expect(restored.campaign.age).toBe('foundations');
  expect(restored.campaign.defeatedBosses).toEqual([]);
  expect(restored.campaign.regionalBoss.hp).toBe(FIRST_REGIONAL_BOSS.maxHp);
  expect(restored.player.hp).toBe(1);
  expect(errors).toEqual([]);
});

test('hearth offers one-day sleep without long skips or age announcements', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame();
  initial.player.x = 20;
  initial.player.y = 17;
  initial.player.hp = 40;
  initial.player.mana = 10;
  initial.player.stamina = 30;
  await seed(page, initial);
  await page.keyboard.press('E');
  await expect(page.getByRole('dialog')).not.toContainText(
    /one year|ten years|your age/i,
  );
  const before = await state(page);
  await page
    .getByRole('button', { name: /sleep one day|rest one day/i })
    .click();
  const after = await state(page);
  expect(after.day).toBe(before.day + 1);
  expect(after.age).toBe(before.age);
  expect(after.player.hp).toBe(100);
  expect(after.player.mana).toBe(60);
  expect(after.player.stamina).toBe(100);
  expect(after.campaign).toEqual(before.campaign);
  expect(after.generation).toBe(before.generation);
  await expect(page.locator('#event-log')).not.toContainText('You are now');
  expect(errors).toEqual([]);
});

test('failed encounter checkpoint costs no hand resources and can be retried after storage recovers', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = preparedPlayer();
  initial.player.y = 30.5;
  await seed(page, initial);
  await page.evaluate((checkpointKey) => {
    const original = Storage.prototype.setItem;
    document.documentElement.dataset.failedCheckpointWrites = '0';
    Storage.prototype.setItem = function (key, value) {
      if (key === checkpointKey) {
        document.documentElement.dataset.failedCheckpointWrites = String(
          Number(document.documentElement.dataset.failedCheckpointWrites) + 1,
        );
        throw new DOMException(
          'Test checkpoint quota exhausted',
          'QuotaExceededError',
        );
      }
      return original.call(this, key, value);
    };
    (
      window as unknown as { restoreCheckpointWrites: () => void }
    ).restoreCheckpointWrites = () => {
      Storage.prototype.setItem = original;
    };
  }, CHECKPOINT_KEY);
  const before = await state(page);
  let attempts = 0;
  for (const hand of ['left', 'right'] as const) {
    const target = await bossView(page);
    await page.mouse.click(target.x, target.y, { button: hand });
    await expect
      .poll(() =>
        page.evaluate(() =>
          Number(document.documentElement.dataset.failedCheckpointWrites),
        ),
      )
      .toBe(++attempts);
    await expect(page.locator('#toast')).toContainText(
      'Test checkpoint quota exhausted',
    );
    const failed = await state(page);
    expect(failed.player.mana).toBe(before.player.mana);
    expect(failed.player.stamina).toBe(before.player.stamina);
    expect(failed.equipment).toEqual(before.equipment);
    expect(failed.skills).toEqual(before.skills);
    expect(failed.campaign).toEqual(before.campaign);
  }
  await page.evaluate(() => {
    (
      window as unknown as { restoreCheckpointWrites: () => void }
    ).restoreCheckpointWrites();
  });
  const target = await bossView(page);
  await page.mouse.click(target.x, target.y, { button: 'left' });
  await expect
    .poll(async () => (await state(page)).campaign.regionalBoss.hp)
    .toBe(FIRST_REGIONAL_BOSS.maxHp - 20);
  expect((await state(page)).player.mana).toBeLessThan(before.player.mana);
  const checkpoint = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    CHECKPOINT_KEY,
  );
  expect(checkpoint.campaign.regionalBoss.hp).toBe(FIRST_REGIONAL_BOSS.maxHp);
  expect(checkpoint.player.mana).toBe(before.player.mana);
  expect(errors).toEqual([]);
});

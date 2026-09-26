import { expect, type Page } from '@playwright/test';
import { MAP_WIDTH, MAP_HEIGHT } from '../../src/world';
import type { State } from '../../src/model';

// Browser evaluation observes state/collision only; player actions use real inputs.
export async function readState(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
}
export async function aimAt(page: Page, target: { x: number; y: number }) {
  const point = await page.evaluate(async (target) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const state = game.scene.getScene('world').store.state;
    const scene = game.scene.getScene(
      state.journey.location === 'home' ? 'world' : 'campaign',
    );
    const camera = scene.cameras.main,
      rect = game.canvas.getBoundingClientRect();
    const ground =
      state.journey.location === 'home'
        ? scene.project(target.x, target.y)
        : { x: (target.x - target.y) * 40, y: (target.x + target.y) * 20 };
    const screen = camera.matrix.transformPoint(
      ground.x - camera.scrollX,
      ground.y - 24 - camera.scrollY,
    );
    return { x: rect.left + screen.x, y: rect.top + screen.y };
  }, target);
  await page.mouse.move(point.x, point.y);
}

// Plan a walk using collision observations; execute it through ordinary keys.
export async function walkTo(
  page: Page,
  goal: { x: number; y: number },
  radius = 1.15,
) {
  const route = await page.evaluate(
    async ({ goal, radius, width, height }) => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      const s = scene.store.state;
      const home = s.journey.location === 'home',
        fly = s.journey.ascended;
      const clear = (x: number, y: number) =>
        home
          ? fly
            ? x > 0.5 && x < width - 0.5 && y > 0.5 && y < height - 0.5
            : ![
                [0, 0],
                [0.22, 0],
                [-0.22, 0],
                [0, 0.22],
                [0, -0.22],
              ].some(([dx, dy]) => scene.blockedAt(x + dx, y + dy))
          : x > 10.1 && x < 19.9 && y > 10.1 && y < 19.9;
      const start = {
        x: Math.round(s.player.x * 2) / 2,
        y: Math.round(s.player.y * 2) / 2,
      };
      const key = (p: { x: number; y: number }) => p.x + ',' + p.y;
      const queue = [start],
        parent = new Map<string, string | null>([[key(start), null]]);
      let end: string | null = null;
      for (let n = 0; n < queue.length && n < 10000; n++) {
        const p = queue[n];
        if (
          Math.hypot(p.x - goal.x, p.y - goal.y) < radius &&
          (!home || fly || scene.terrain.canTraverse(p, goal))
        ) {
          end = key(p);
          break;
        }
        for (const [dx, dy] of [
          [0, 0.5],
          [0, -0.5],
          [0.5, 0],
          [-0.5, 0],
          [0.5, 0.5],
          [0.5, -0.5],
          [-0.5, 0.5],
          [-0.5, -0.5],
        ]) {
          const q = { x: p.x + dx, y: p.y + dy },
            k = key(q);
          if (parent.has(k)) continue;
          if (home && !fly && !scene.canTraverse(p, q)) continue;
          if (
            ![0.25, 0.5, 0.75, 1].every((t) =>
              clear(p.x + dx * t, p.y + dy * t),
            )
          )
            continue;
          parent.set(k, key(p));
          queue.push(q);
        }
      }
      if (!end) throw Error('No route to ' + JSON.stringify(goal));
      const result: { x: number; y: number }[] = [];
      for (let k: string | null = end; k; k = parent.get(k) ?? null) {
        const [x, y] = k.split(',').map(Number);
        result.push({ x, y });
      }
      return result.reverse().slice(1);
    },
    { goal, radius, width: MAP_WIDTH, height: MAP_HEIGHT },
  );
  for (const waypoint of route) {
    const deadline = Date.now() + 2500;
    while (Date.now() < deadline) {
      const p = (await readState(page)).player,
        dx = waypoint.x - p.x,
        dy = waypoint.y - p.y;
      if (Math.hypot(dx, dy) < 0.17) break;
      const sx = (dx - dy) * 40,
        sy = (dx + dy) * 20,
        angle = Math.atan2(sy, sx);
      const sector = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
      const keys = [
        ['d'],
        ['d', 's'],
        ['s'],
        ['a', 's'],
        ['a'],
        ['a', 'w'],
        ['w'],
        ['d', 'w'],
      ][sector];
      for (const key of keys) await page.keyboard.down(key);
      await page.waitForTimeout(45);
      for (const key of keys) await page.keyboard.up(key);
    }
  }
  const p = (await readState(page)).player;
  expect(
    Math.hypot(p.x - goal.x, p.y - goal.y),
    'Reached interaction by walking',
  ).toBeLessThan(radius + 0.35);
}

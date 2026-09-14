import type { Page } from '@playwright/test';

export async function aimHand(page: Page, direction = { x: 1, y: 0 }) {
  const point = await page.evaluate(async (direction) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const p = scene.store.state.player;
    const screenX = (p.x - p.y) * 40;
    const screenY = (p.x + p.y) * 20 - 24;
    const rect = game.canvas.getBoundingClientRect();
    // Camera scroll includes the zoom-center offset; use its rendered matrix.
    const screen = camera.matrix.transformPoint(
      screenX - camera.scrollX,
      screenY - camera.scrollY,
    );
    return {
      x: rect.left + screen.x + direction.x * 100,
      y: rect.top + screen.y + direction.y * 100,
    };
  }, direction);
  await page.mouse.move(point.x, point.y);
}

export async function handDown(page: Page, button: 'left' | 'right') {
  await aimHand(page);
  await page.mouse.down({ button });
}

export async function handClick(page: Page, button: 'left' | 'right') {
  await handDown(page, button);
  await page.mouse.up({ button });
}

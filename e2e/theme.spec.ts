import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { routes } from './routes';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';
const WHITE = 'rgb(255, 255, 255)';

// The site has one theme, light on white. This file checks contrast on every route and that there is no theme switch.
test.describe('light theme', () => {
  for (const r of routes()) {
    test(`contrast ${r.path}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'one width is enough for colour contrast');
      await page.goto(BASE + r.path.replace(/^\//, ''));
      await expect(page.locator('body')).toHaveCSS('background-color', WHITE);
      await page.waitForTimeout(900);
      const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(axe.violations.flatMap((v) => v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${(n.any[0]?.message ?? '').slice(0, 80)}`))).toEqual([]);
    });
  }
});

test('there is no theme switch, and neither a dark system setting nor an old saved choice changes the page', async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('are-theme', 'dark'));
  await page.goto(BASE);
  const html = page.locator('html');
  await expect(page.locator('body')).toHaveCSS('background-color', WHITE);
  await expect(html).toHaveCSS('color-scheme', 'light');
  await expect(html).not.toHaveAttribute('data-theme', /./);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff');
  if (info.project.name !== 'desktop') await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('button', { name: /(dark|light) theme/i })).toHaveCount(0);
});

test('simulations sit on a light panel with a visible edge', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(BASE + 'model/credit/');
  const panel = await page.locator('.figure').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, edge: parseFloat(s.borderTopWidth) };
  });
  const channels = panel.bg.match(/\d+/g)!.slice(0, 3).map(Number);
  expect(Math.min(...channels)).toBeGreaterThan(230);
  expect(panel.edge).toBeGreaterThanOrEqual(1);
});

import { expect, test, type Page } from '@playwright/test';
import { BASE, COMPANY_PAGES, expectInView, gotoPage, watchErrors } from './helpers';

const items = (page: Page) => page.locator('li.fc-faq-item');
const buttons = (page: Page) => page.locator('button.fc-faq-btn');
const status = (page: Page) => page.locator('.fc-faq-tools [role=status]');

/** Ids of every FAQ item, read from a page with no filter or hash. */
async function faqIds(page: Page, path: string): Promise<string[]> {
  await gotoPage(page, path);
  return page.locator('li.fc-faq-item').evaluateAll((els) => els.map((e) => e.id.replace(/^faq-/, '')));
}

for (const pg of COMPANY_PAGES) {
  test.describe(`FAQ on /${pg.path}`, () => {
    test(`has at least ${pg.faqMin} questions and no empty answers`, async ({ page }) => {
      await gotoPage(page, pg.path);
      const n = await items(page).count();
      expect(n).toBeGreaterThanOrEqual(pg.faqMin);
      for (let i = 0; i < n; i++) expect((await items(page).nth(i).locator('.fc-faq-a').innerText()).trim().length).toBeGreaterThan(0);
    });

    test('one item expands and collapses (aria-expanded and visibility)', async ({ page }) => {
      await gotoPage(page, pg.path);
      const btn = buttons(page).first();
      const panel = items(page).first().locator('.fc-faq-a');
      await expect(btn).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'true');
      await expect(panel).toBeVisible();
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
    });

    test('expand all opens every shown item, then collapses them', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await buttons(page).count();
      await page.getByRole('button', { name: 'Expand all', exact: true }).click();
      for (let i = 0; i < total; i++) await expect(buttons(page).nth(i)).toHaveAttribute('aria-expanded', 'true');
      await page.getByRole('button', { name: 'Collapse all', exact: true }).click();
      for (let i = 0; i < total; i++) await expect(buttons(page).nth(i)).toHaveAttribute('aria-expanded', 'false');
    });

    test('search filters, shows a live count and a no-result state, and clears', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await items(page).count();
      await expect(status(page)).toContainText(String(total));
      await page.getByRole('searchbox').fill('zzqxjwv');
      await expect(items(page)).toHaveCount(0);
      await expect(status(page)).toContainText('No questions match');
      await expect(page.getByText('No question matches your search')).toBeVisible();
      await page.getByRole('searchbox').fill('');
      await expect(items(page)).toHaveCount(total);
      await expect(status(page)).toContainText(String(total));
    });

    test('category filter narrows the list, and All restores it', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await items(page).count();
      const chips = page.locator('.fc-chip');
      const cats = await chips.count();
      expect(cats).toBeGreaterThan(1);
      await chips.nth(1).click();
      await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true');
      const narrowed = await items(page).count();
      expect(narrowed).toBeGreaterThan(0);
      expect(narrowed).toBeLessThan(total);
      await chips.nth(0).click();
      await expect(items(page)).toHaveCount(total);
    });

    test('deep link #faq-<id> on first load opens, scrolls into view and focuses the item', async ({ page }) => {
      const ids = await faqIds(page, pg.path);
      const id = ids[Math.floor(ids.length * 0.6)];
      await page.goto(`${BASE}${pg.path}#faq-${id}`);
      const li = page.locator(`li#faq-${id}`);
      await expect(li).toHaveCount(1);
      await expect(li.locator('button.fc-faq-btn')).toHaveAttribute('aria-expanded', 'true');
      await expectInView(page, li);
      await expect(li.locator('button.fc-faq-btn')).toBeFocused();
    });

    test('hash change to an item hidden by a filter clears the filter, opens and focuses it', async ({ page }) => {
      const ids = await faqIds(page, pg.path);
      const id = ids[Math.floor(ids.length * 0.6)];
      await gotoPage(page, pg.path);
      await page.getByRole('searchbox').fill('zzqxjwv');
      await expect(items(page)).toHaveCount(0);
      await page.evaluate((h) => { location.hash = h; }, `#faq-${id}`);
      const li = page.locator(`li#faq-${id}`);
      await expect(li).toHaveCount(1);
      await expect(li.locator('button.fc-faq-btn')).toHaveAttribute('aria-expanded', 'true');
      await expectInView(page, li);
      await expect(li.locator('button.fc-faq-btn')).toBeFocused();
    });
  });
}

test('an in-app link to the assessment FAQ anchor (pushState + routechange) opens the item', async ({ page }) => {
  const ids = await faqIds(page, 'services/assessment/');
  const id = ids[Math.floor(ids.length * 0.6)];
  const errors = watchErrors(page);
  await gotoPage(page, 'for-companies/');
  await page.evaluate((target) => {
    window.history.pushState(null, '', target);
    window.dispatchEvent(new Event('routechange'));
  }, `${BASE}services/assessment/#faq-${id}`);
  await expect(page).toHaveURL(new RegExp(`services/assessment/#faq-${id}$`));
  const li = page.locator(`li#faq-${id}`);
  await expect(li).toHaveCount(1);
  await expect(li.locator('button.fc-faq-btn')).toHaveAttribute('aria-expanded', 'true');
  await expectInView(page, li);
  await expect(li.locator('button.fc-faq-btn')).toBeFocused();
  expect(errors).toEqual([]);
});

const { test, expect } = require('@playwright/test');

test.describe('Static pages', () => {
  const pages = ['/privacy', '/login', '/signup'];

  for (const path of pages) {
    test(`loads ${path}`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main, body')).toBeVisible();
    });
  }
});

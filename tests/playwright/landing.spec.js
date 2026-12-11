const { test, expect } = require('@playwright/test');

test.describe('Landing page', () => {
  test('hero CTA scrolls to waitlist form', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const cta = page.getByRole('link', { name: /join waitlist|unisciti alla lista|auf die warteliste/i });
    await expect(cta).toBeVisible();
    await cta.click();

    await expect(page.locator('#waitlist-form')).toBeVisible();
  });

  test('navigation links are present', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('link', { name: /how it works|come funziona|so funktioniert/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /channels|canali|kanäle/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /pricing|prezzi|preise/i })).toBeVisible();
  });

  test('login link routes to login page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const loginLink = page.getByRole('link', { name: /log in|accedi|anmelden/i });
    await expect(loginLink).toBeVisible();
    await loginLink.click();

    await expect(page).toHaveURL(/\/login/);
  });
});

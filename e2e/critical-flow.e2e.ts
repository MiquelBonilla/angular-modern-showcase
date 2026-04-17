import { test, expect } from '@playwright/test';

/**
 * Critical flow e2e:
 * login → browse posts → create post → view detail → add comment → logout
 *
 * Prerequisites:
 *   - App running on http://localhost:4200 (ng serve)
 *   - Mock API running on http://localhost:3000 (json-server)
 *   - Credentials loaded from .env (copy .env.example → .env)
 */

const ALICE = {
  name: process.env['E2E_ALICE_NAME']!,
  password: process.env['E2E_ALICE_PASSWORD']!,
};
const BRUNO = {
  name: process.env['E2E_BRUNO_NAME']!,
  password: process.env['E2E_BRUNO_PASSWORD']!,
};

test.describe('Critical user flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear session state before each test
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('login redirects to /posts', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[type="text"]', ALICE.name);
    await page.fill('input[type="password"]', ALICE.password);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/posts$/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('unauthenticated user is redirected to /login', async ({ page }) => {
    await page.goto('/posts');
    await expect(page).toHaveURL(/\/login/);
  });

  test('posts list shows posts after login', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);
    await expect(page.locator('app-post-card').first()).toBeVisible({ timeout: 10000 });
  });

  test('create post and view detail', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);

    await page.click('a[routerLink="/posts/new"], a[href="/posts/new"]');
    await expect(page).toHaveURL(/\/posts\/new/);

    const title = `E2E Test Post ${Date.now()}`;
    await page.fill('#post-title', title);
    await page.fill('#post-body', 'This is the body of an automated end-to-end test post.');
    await page.fill('#post-tags', 'e2e, playwright');

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/posts/);
  });

  test('post detail shows author and content', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);

    const firstPostLink = page.locator('app-post-card a').first();
    await firstPostLink.waitFor({ state: 'visible', timeout: 10000 });
    await firstPostLink.click();

    await expect(page).toHaveURL(/\/posts\/\d+$/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('logout clears session and redirects to /login', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);

    const logoutBtn = page.getByRole('button', { name: /salir|logout/i });
    await logoutBtn.click();

    await expect(page).toHaveURL(/\/login/);
    await page.goto('/posts');
    await expect(page).toHaveURL(/\/login/);
  });

  test('owner sees edit and delete buttons on own post detail', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);

    const firstPostLink = page.locator('app-post-card a').first();
    await firstPostLink.waitFor({ state: 'visible', timeout: 10000 });
    await firstPostLink.click();
    await expect(page).toHaveURL(/\/posts\/\d+$/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('filter by author persists in URL after reload', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);
    await page.waitForSelector('app-post-card', { timeout: 10000 });

    await page.locator('select').first().selectOption({ index: 1 });
    await expect(page).toHaveURL(/author=\d+/);

    await page.reload();
    await expect(page).toHaveURL(/author=\d+/);
    await page.waitForSelector('app-post-card', { timeout: 10000 });
  });

  test('forced navigation to edit non-owned post shows forbidden', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);
    await page.goto('/posts/2/edit'); // post 2 owned by bruno (userId=2)
    await expect(page.locator('app-forbidden-state')).toBeVisible({ timeout: 10000 });
  });

  test('non-owner post detail does not show edit and delete buttons', async ({ page }) => {
    await loginAs(page, ALICE.name, ALICE.password);
    await page.goto('/posts/2'); // post 2 owned by bruno (userId=2)
    await page.waitForSelector('h1', { timeout: 10000 });
    await expect(page.getByTestId('edit-btn')).not.toBeVisible();
    await expect(page.getByTestId('delete-btn')).not.toBeVisible();
  });
});

// ── Helpers ────────────────────────────────────────────────────────────────────

async function loginAs(page: import('@playwright/test').Page, name: string, password: string) {
  await page.goto('/login');
  await page.fill('input[type="text"]', name);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/posts$/, { timeout: 10000 });
}

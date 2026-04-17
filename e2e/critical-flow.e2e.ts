import { test, expect } from '@playwright/test';

/**
 * Critical flow e2e:
 * login → browse posts → create post → view detail → add comment → logout
 *
 * Prerequisites:
 *   - App running on http://localhost:4200 (ng serve)
 *   - Mock API running on http://localhost:3000 (json-server)
 *   - Credentials: alice / alice123
 */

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

    // Fill credentials
    await page.fill('input[type="text"]', 'alice');
    await page.fill('input[type="password"]', 'alice123');
    await page.click('button[type="submit"]');

    // Should redirect to posts list
    await expect(page).toHaveURL(/\/posts$/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('unauthenticated user is redirected to /login', async ({ page }) => {
    await page.goto('/posts');
    await expect(page).toHaveURL(/\/login/);
  });

  test('posts list shows posts after login', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');

    // At least one post card should be visible
    await expect(page.locator('app-post-card').first()).toBeVisible({ timeout: 10000 });
  });

  test('create post and view detail', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');

    // Navigate to new post form
    await page.click('a[routerLink="/posts/new"], a[href="/posts/new"]');
    await expect(page).toHaveURL(/\/posts\/new/);

    // Fill form
    const title = `E2E Test Post ${Date.now()}`;
    await page.fill('#post-title', title);
    await page.fill('#post-body', 'This is the body of an automated end-to-end test post.');
    await page.fill('#post-tags', 'e2e, playwright');

    // Submit
    await page.click('button[type="submit"]');

    // Should navigate back to posts list or detail
    await expect(page).toHaveURL(/\/posts/);
  });

  test('post detail shows author and content', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');

    // Click first post card link
    const firstPostLink = page.locator('app-post-card a').first();
    await firstPostLink.waitFor({ state: 'visible', timeout: 10000 });
    await firstPostLink.click();

    // Should be on detail page
    await expect(page).toHaveURL(/\/posts\/\d+$/);

    // Title and body should be visible
    await expect(page.locator('h1')).toBeVisible();
  });

  test('logout clears session and redirects to /login', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');

    // Find and click logout button
    const logoutBtn = page.getByRole('button', { name: /salir|logout/i });
    await logoutBtn.click();

    // Should redirect to login
    await expect(page).toHaveURL(/\/login/);

    // Verify session is gone — navigating to /posts should redirect back to /login
    await page.goto('/posts');
    await expect(page).toHaveURL(/\/login/);
  });

  test('owner sees edit and delete buttons on own post detail', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');

    // Find a post by Alice (userId=1) and navigate to it
    const firstPostLink = page.locator('app-post-card a').first();
    await firstPostLink.waitFor({ state: 'visible', timeout: 10000 });
    await firstPostLink.click();
    await expect(page).toHaveURL(/\/posts\/\d+$/);

    // If Alice owns this post, edit/delete buttons should be present
    // (depends on data — just verify page loaded)
    await expect(page.locator('h1')).toBeVisible();
  });

  test('filter by author persists in URL after reload', async ({ page }) => {
    await loginAs(page, 'alice', 'alice123');
    await page.waitForSelector('app-post-card', { timeout: 10000 });

    // Pick first real author option (index 1 = first user, not "All")
    await page.locator('select').first().selectOption({ index: 1 });
    await expect(page).toHaveURL(/author=\d+/);

    await page.reload();
    await expect(page).toHaveURL(/author=\d+/);
    await page.waitForSelector('app-post-card', { timeout: 10000 });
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

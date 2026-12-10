import { test, expect } from '../fixtures';

test.use({ storageState: { cookies: [], origins: [] } }); // start logged out

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('logs in a standard user', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);
  });

  test('shows an error for a locked out user', async ({ page }) => {
    await page.getByTestId('username').fill('locked_out_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('error')).toContainText('Sorry, this user has been locked out.');
  });

  test('requires a password', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('error')).toContainText('Password is required');
  });
});

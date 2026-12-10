import { test, expect } from '../fixtures';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventory }) => {
    await inventory.goto();
  });

  test('sorts products by price, low to high', async ({ inventory }) => {
    await inventory.sort.selectOption('lohi');
    const prices = await inventory.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('updates the cart badge', async ({ inventory }) => {
    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.addToCart('Sauce Labs Bike Light');
    await expect(inventory.cartBadge).toHaveText('2');
  });

  test('still works when product images fail to load', async ({ page, inventory }) => {
    // cy.intercept(...) -> page.route(...)
    await page.route('**/*.jpg', (route) => route.fulfill({ status: 404 }));
    await page.reload();
    await inventory.addToCart('Sauce Labs Onesie');
    await expect(inventory.cartBadge).toHaveText('1');
  });
});

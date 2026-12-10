import { test, expect } from '../fixtures';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventory }) => {
    await inventory.goto();
  });

  test('completes an order', async ({ inventory, checkout, customer }) => {
    await inventory.addToCart('Sauce Labs Backpack');
    await checkout.startFromCart();
    await checkout.fillCustomer(customer);

    const { subtotal, tax, total } = await checkout.totals();
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkout.finish();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });

  test('requires a postal code', async ({ inventory, checkout }) => {
    await inventory.addToCart('Sauce Labs Bolt T-Shirt');
    await checkout.startFromCart();
    await checkout.fillCustomer({ firstName: 'Asha', lastName: 'Tester' });
    await expect(checkout.error).toContainText('Postal Code is required');
  });
});

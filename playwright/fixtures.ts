import { test as base, expect } from '@playwright/test';
import { InventoryPage } from './pages/InventoryPage';
import { CheckoutPage, type Customer } from './pages/CheckoutPage';

/** Fixtures replace Cypress custom commands + cy.fixture(): typed, injected, no globals. */
export const test = base.extend<{ inventory: InventoryPage; checkout: CheckoutPage; customer: Customer }>({
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  customer: async ({}, use) => use({ firstName: 'Asha', lastName: 'Tester', postalCode: '201301' }),
});

export { expect };

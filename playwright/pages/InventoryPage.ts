import type { Locator, Page } from '@playwright/test';

/** Replaces the Cypress custom commands cy.addToCart() and cy.getByTest(). */
export class InventoryPage {
  readonly items: Locator;
  readonly prices: Locator;
  readonly sort: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.prices = page.getByTestId('inventory-item-price');
    this.sort = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  goto() {
    return this.page.goto('/inventory.html');
  }

  async addToCart(productName: string) {
    await this.items.filter({ hasText: productName }).getByRole('button', { name: 'Add to cart' }).click();
  }

  async priceValues(): Promise<number[]> {
    return (await this.prices.allInnerTexts()).map((p) => Number(p.replace('$', '')));
  }
}

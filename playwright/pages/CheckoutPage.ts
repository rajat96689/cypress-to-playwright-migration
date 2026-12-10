import type { Locator, Page } from '@playwright/test';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  readonly error: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByTestId('error');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async startFromCart() {
    await this.page.getByTestId('shopping-cart-link').click();
    await this.page.getByTestId('checkout').click();
  }

  async fillCustomer(c: Partial<Customer>) {
    if (c.firstName !== undefined) await this.page.getByTestId('firstName').fill(c.firstName);
    if (c.lastName !== undefined) await this.page.getByTestId('lastName').fill(c.lastName);
    if (c.postalCode !== undefined) await this.page.getByTestId('postalCode').fill(c.postalCode);
    await this.page.getByTestId('continue').click();
  }

  /** No nested .then() pyramid: every value is a plain awaited variable. */
  async totals() {
    const amount = async (id: string) => {
      const text = await this.page.getByTestId(id).innerText();
      return Number(text.match(/\$([\d.]+)/)![1]);
    };
    return { subtotal: await amount('subtotal-label'), tax: await amount('tax-label'), total: await amount('total-label') };
  }

  finish() {
    return this.page.getByTestId('finish').click();
  }
}

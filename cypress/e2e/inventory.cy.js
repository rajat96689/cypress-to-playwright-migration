describe('Inventory', () => {
  beforeEach(() => {
    cy.login();
    // SauceDemo is a single-page app: deep links return HTTP 404 with a working page.
    // Cypress fails on non-2xx by default; Playwright's goto() does not.
    cy.visit('/inventory.html', { failOnStatusCode: false });
  });

  it('sorts products by price, low to high', () => {
    cy.getByTest('product-sort-container').select('lohi');
    cy.getByTest('inventory-item-price').then(($prices) => {
      const prices = [...$prices].map((el) => Number(el.innerText.replace('$', '')));
      expect(prices).to.deep.equal([...prices].sort((a, b) => a - b));
    });
  });

  it('updates the cart badge', () => {
    cy.addToCart('Sauce Labs Backpack');
    cy.addToCart('Sauce Labs Bike Light');
    cy.getByTest('shopping-cart-badge').should('have.text', '2');
  });

  it('still works when product images fail to load', () => {
    cy.intercept('GET', '**/*.jpg', { statusCode: 404 });
    cy.reload();
    cy.addToCart('Sauce Labs Onesie');
    cy.getByTest('shopping-cart-badge').should('have.text', '1');
  });
});

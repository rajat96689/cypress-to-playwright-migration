describe('Checkout', () => {
  beforeEach(() => {
    cy.login();
    // SauceDemo is a single-page app: deep links return HTTP 404 with a working page.
    // Cypress fails on non-2xx by default; Playwright's goto() does not.
    cy.visit('/inventory.html', { failOnStatusCode: false });
  });

  it('completes an order', () => {
    cy.addToCart('Sauce Labs Backpack');
    cy.getByTest('shopping-cart-link').click();
    cy.getByTest('checkout').click();

    cy.fixture('customer').then((c) => {
      cy.getByTest('firstName').type(c.firstName);
      cy.getByTest('lastName').type(c.lastName);
      cy.getByTest('postalCode').type(c.postalCode);
    });
    cy.getByTest('continue').click();

    cy.getByTest('subtotal-label').invoke('text').then((subtotalText) => {
      cy.getByTest('tax-label').invoke('text').then((taxText) => {
        cy.getByTest('total-label').invoke('text').then((totalText) => {
          const amount = (t) => Number(t.match(/\$([\d.]+)/)[1]);
          expect(amount(totalText)).to.be.closeTo(amount(subtotalText) + amount(taxText), 0.01);
        });
      });
    });

    cy.getByTest('finish').click();
    cy.getByTest('complete-header').should('have.text', 'Thank you for your order!');
  });

  it('requires a postal code', () => {
    cy.addToCart('Sauce Labs Bolt T-Shirt');
    cy.getByTest('shopping-cart-link').click();
    cy.getByTest('checkout').click();
    cy.getByTest('firstName').type('Asha');
    cy.getByTest('lastName').type('Tester');
    cy.getByTest('continue').click();
    cy.getByTest('error').should('contain.text', 'Postal Code is required');
  });
});

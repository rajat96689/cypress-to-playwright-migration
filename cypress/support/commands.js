// Custom commands: the Cypress way to share steps between specs.

Cypress.Commands.add('getByTest', (id) => cy.get(`[data-test="${id}"]`));

Cypress.Commands.add('login', (username = 'standard_user', password = 'secret_sauce') => {
  // cy.session caches the logged-in state across tests and specs.
  cy.session(
    username,
    () => {
      cy.visit('/');
      cy.getByTest('username').type(username);
      cy.getByTest('password').type(password, { log: false });
      cy.getByTest('login-button').click();
      cy.url().should('include', '/inventory.html');
    },
    { cacheAcrossSpecs: true },
  );
});

Cypress.Commands.add('addToCart', (productName) => {
  cy.contains('[data-test="inventory-item"]', productName).find('button').contains('Add to cart').click();
});

describe('Login', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('logs in a standard user', () => {
    cy.getByTest('username').type('standard_user');
    cy.getByTest('password').type('secret_sauce');
    cy.getByTest('login-button').click();
    cy.url().should('include', '/inventory.html');
    cy.getByTest('inventory-item').should('have.length', 6);
  });

  it('shows an error for a locked out user', () => {
    cy.getByTest('username').type('locked_out_user');
    cy.getByTest('password').type('secret_sauce');
    cy.getByTest('login-button').click();
    cy.getByTest('error').should('contain.text', 'Sorry, this user has been locked out.');
  });

  it('requires a password', () => {
    cy.getByTest('username').type('standard_user');
    cy.getByTest('login-button').click();
    cy.getByTest('error').should('contain.text', 'Password is required');
  });
});

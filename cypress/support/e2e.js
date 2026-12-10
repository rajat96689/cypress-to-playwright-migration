import './commands';

// The demo site logs third-party errors that are not related to our tests.
Cypress.on('uncaught:exception', () => false);

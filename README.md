# Cypress to Playwright Migration

[![CI](https://github.com/rajat96689/cypress-to-playwright-migration/actions/workflows/ci.yml/badge.svg)](https://github.com/rajat96689/cypress-to-playwright-migration/actions/workflows/ci.yml)
[![Live report](https://img.shields.io/badge/report-GitHub%20Pages-blue)](https://rajat96689.github.io/cypress-to-playwright-migration/)
![Cypress](https://img.shields.io/badge/Cypress-16-17202C?logo=cypress)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright)

The **same 9 end-to-end tests** written twice against the same app ([SauceDemo](https://www.saucedemo.com)): once in Cypress (`cypress/`), once in Playwright + TypeScript (`playwright/`).
CI runs both suites side by side on every push and compares them.

**Start here:** [MIGRATION.md](MIGRATION.md), a command mapping table and the step-by-step process I use for real migrations.
**Live report:** https://rajat96689.github.io/cypress-to-playwright-migration/

## What the migration shows

| Cypress pattern | Playwright replacement | Where |
|---|---|---|
| `Cypress.Commands.add('login')` + `cy.session()` | Setup project + `storageState` | `playwright/tests/auth.setup.ts` |
| Custom commands (`cy.addToCart`, `cy.getByTest`) | Typed page objects + `test.extend()` fixtures | `playwright/pages/`, `playwright/fixtures.ts` |
| Nested `.then()` to read values | Plain `async/await` | `playwright/pages/CheckoutPage.ts` |
| `cy.intercept()` | `page.route()` | `inventory.spec.ts` |
| `cy.fixture('customer')` | Typed fixture | `playwright/fixtures.ts` |
| JavaScript, global `cy` | TypeScript strict mode | `tsconfig.json` |

Side by side:

```js
// Cypress
cy.getByTest('username').type('locked_out_user');
cy.getByTest('password').type('secret_sauce');
cy.getByTest('login-button').click();
cy.getByTest('error').should('contain.text', 'Sorry, this user has been locked out.');
```

```ts
// Playwright
await page.getByTestId('username').fill('locked_out_user');
await page.getByTestId('password').fill('secret_sauce');
await page.getByTestId('login-button').click();
await expect(page.getByTestId('error')).toContainText('Sorry, this user has been locked out.');
```

## Run it

```bash
npm ci
npx cypress install && npm run cy:run                       # Cypress suite
npx playwright install --with-deps chromium && npm run pw:test   # Playwright suite
```

## Related

- [playwright-ts-e2e-framework](https://github.com/rajat96689/playwright-ts-e2e-framework): full UI + API framework with Allure and CI.
- [flaky-test-playbook](https://github.com/rajat96689/flaky-test-playbook): six causes of flaky tests and their fixes.

## About

Built by **Rajat Gupta**, Senior SDET (7 years). I've led a Cypress to Playwright migration of a large production suite and help teams do the same: framework setup, migration, flaky test fixes and CI/CD. Available for freelance work.

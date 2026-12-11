# Cypress to Playwright: migration guide

This is the process I follow when moving a team's suite from Cypress to Playwright. Every example below comes from this repo: compare `cypress/` with `playwright/` to see the full before and after.

## 1. Command mapping

| Cypress | Playwright | Notes |
|---|---|---|
| `cy.visit('/path')` | `await page.goto('/path')` | `baseURL` set in config in both. Cypress fails on a non-2xx status by default; Playwright does not. SPA deep links that return 404 need `failOnStatusCode: false` in Cypress |
| `cy.get('[data-test="x"]')` | `page.getByTestId('x')` | Set `testIdAttribute: 'data-test'` once in config |
| `cy.contains(sel, 'text')` | `locator.filter({ hasText: 'text' })` | Or `page.getByText()` / `getByRole()` |
| `.type('abc')` | `.fill('abc')` | Use `pressSequentially()` only when key events matter |
| `.click()` | `.click()` | Both auto-wait for actionability |
| `.select('lohi')` | `.selectOption('lohi')` | |
| `.should('have.text', 'x')` | `await expect(loc).toHaveText('x')` | Both retry until timeout |
| `.should('have.length', 6)` | `await expect(loc).toHaveCount(6)` | |
| `.should('contain.text', 'x')` | `await expect(loc).toContainText('x')` | |
| `cy.url().should('include', '/x')` | `await expect(page).toHaveURL(/\/x/)` | |
| `.invoke('text').then(t => ...)` | `const t = await loc.innerText()` | No callback nesting |
| `cy.intercept(url, stub)` | `await page.route(url, r => r.fulfill(stub))` | Register before the page makes the request |
| `cy.wait('@alias')` | `const p = page.waitForResponse(url)` ... `await p` | Create the promise before the action |
| `cy.session(id, setup)` | Setup project + `storageState` | Runs once per run, not per spec |
| `cy.fixture('customer')` | A typed fixture or a plain import | Type-checked test data |
| `Cypress.Commands.add(...)` | Page objects or `test.extend()` fixtures | Injected, typed, no global namespace |
| `beforeEach` / `describe` / `it` | `test.beforeEach` / `test.describe` / `test` | |
| `retries: { runMode: 1 }` | `retries: process.env.CI ? 1 : 0` | |

## 2. The changes that matter most

### Callback chains become plain `async/await`

Cypress queues commands, so reading three values means three nested `.then()` blocks:

```js
cy.getByTest('subtotal-label').invoke('text').then((subtotalText) => {
  cy.getByTest('tax-label').invoke('text').then((taxText) => {
    cy.getByTest('total-label').invoke('text').then((totalText) => {
      expect(amount(totalText)).to.be.closeTo(amount(subtotalText) + amount(taxText), 0.01);
    });
  });
});
```

In Playwright they are ordinary variables:

```ts
const { subtotal, tax, total } = await checkout.totals();
expect(total).toBeCloseTo(subtotal + tax, 2);
```

### Custom commands become fixtures and page objects

`cy.login()` and `cy.addToCart()` live on a global `cy` object with no types. In Playwright the same helpers are classes injected through `test.extend()`, so the editor autocompletes them and the compiler catches typos.

### `cy.session()` becomes a setup project

A `setup` project logs in once and writes `.auth/user.json`. Every test project lists it as a dependency and loads it with `storageState`. Tests that need to start logged out opt out with `test.use({ storageState: { cookies: [], origins: [] } })`.

### Network stubbing moves to `page.route()`

Same idea, different API. Playwright routes are per page or per context, so one test's stubs never leak into the next.

## 3. What you gain

- **Parallel by default.** `fullyParallel: true` runs tests across workers on one machine, no paid dashboard needed.
- **Real multi-browser.** Chromium, Firefox and WebKit from the same code.
- **Multi-tab, multi-origin, iframes** without workarounds.
- **Traces.** A failed CI run gives you a full timeline with DOM snapshots and network, not just a screenshot.
- **TypeScript first.** Locators, fixtures and page objects are all typed.

## 4. How I run a real migration

1. **Inventory the suite.** Count specs, custom commands, intercepts and plugins. Flag anything Cypress-specific (plugins, `cy.task`, component tests).
2. **Build the skeleton first.** Config, auth setup project, fixtures, page objects for the most used screens, CI job.
3. **Migrate by feature, not by file.** Move one feature area at a time and run both suites in CI side by side (as this repo does) until the Playwright version is trusted.
4. **Fix, don't copy, the flaky parts.** Hard waits and `cy.wait(1000)` become web-first assertions. Order-dependent tests get their own data.
5. **Switch off the old suite** only when the new one has the same coverage and has been green for a set period.
6. **Hand over.** A README, conventions doc and a short walkthrough so the team owns it.

Hybrid approach for large suites: keep Cypress running for not-yet-migrated areas while new tests are written in Playwright only. Both run in the same pipeline, so coverage never drops during the move.

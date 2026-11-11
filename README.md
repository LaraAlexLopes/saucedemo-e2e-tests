# SauceDemo E2E Tests

[![E2E tests](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/actions/workflows/e2e.yml/badge.svg)](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/actions/workflows/e2e.yml)
[![Report](https://img.shields.io/badge/report-Playwright-2EAD33)](https://laraalexlopes.github.io/saucedemo-e2e-tests)

End-to-end web test automation for [SauceDemo](https://www.saucedemo.com), an e-commerce site built for testing practice, written with **Playwright Test** and **TypeScript**. Every scenario runs on Chromium, Firefox and WebKit. Smoke tests also run on a mobile viewport, and the suite includes visual regression and accessibility checks.

The order summary is not trusted as shown: the suite recalculates item total, 8% tax and total from the catalog and compares them with the screen.

Companion projects: [Restful-Booker API Tests](https://github.com/LaraAlexLopes/restful-booker-api-tests) (Playwright API) and [ServeRest API Tests](https://github.com/LaraAlexLopes/serverest-api-tests) (Postman/Newman).

## Stack

Playwright Test · TypeScript · axe-core · Faker · Docker · GitHub Actions

## What is covered

**38 functional tests per desktop browser** (Chromium, Firefox, WebKit), **5 smoke tests on a Pixel 7 viewport** and **4 visual tests**.

| Area          | Scenarios                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Login         | Valid login, locked-out user, wrong password, unknown user, required username, required password                           |
| Session       | Login required on 4 protected pages, logout ends the session                                                               |
| Inventory     | Full catalog (names, prices, distinct images that load), 4 sort options, details page for each of the 6 products           |
| Cart          | Add two and add all, remove from inventory, remove from cart, cart kept after reload, reset app state                      |
| Checkout      | Purchase with 1, 2 and 6 products with totals recalculated, 3 required customer fields, cancel at each step keeps the cart |
| Accessibility | No serious or critical axe-core violations on login, inventory, cart and both checkout steps                               |
| Visual        | Login, inventory, cart and checkout overview compared with committed baselines                                             |

**Known issues:** 10 tests with [`test.fail()`](https://playwright.dev/docs/api/class-test#test-fail) (see below).

## Findings

SauceDemo ships users with planted defects. Each defect is tracked as a [GitHub issue](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues?q=is%3Aissue) and has a test that asserts the **expected** behaviour, marked with `test.fail()` and tagged `@known-issue`. It passes while the defect exists and fails, as "expected to fail, but passed", if the defect is fixed. Each test was checked to fail for the documented reason, not because of a timeout or a wrong locator.

| ID                                                                      | User                      | Defect                                                                                                             |
| ----------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [KI-01](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/1)  | `problem_user`            | All 6 products show the same image                                                                                 |
| [KI-02](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/2)  | `problem_user`            | Sorting is ignored: the list stays A to Z                                                                          |
| [KI-03](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/3)  | `problem_user`            | Only 3 of the 6 products can be added to the cart, and they cannot be removed                                      |
| [KI-04](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/4)  | `problem_user`            | At checkout, the last name typed goes into the first name field, so the order cannot continue                      |
| [KI-05](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/5)  | `error_user`              | Adding and removing products throws JavaScript errors: only 3 of 6 are added                                       |
| [KI-06](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/6)  | `error_user`              | The checkout accepts an empty last name, and Finish never completes the order                                      |
| [KI-07](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/7)  | `performance_glitch_user` | Login takes about 5 seconds (budget: 2 seconds)                                                                    |
| [KI-08](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/8)  | `visual_user`             | Random wrong prices on the inventory, while checkout charges the real ones. The backpack shows the not-found image |
| [KI-09](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/9)  | `standard_user`           | **Reset App State** empties the cart, but the products keep showing **Remove** until the page reloads              |
| [KI-10](https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues/10) | any                       | The login page has accessibility violations: no `h1`, and content outside landmarks (moderate)                     |

KI-09 affects the regular user and is not among the planted defects SauceDemo documents. It was found while exploring the menu.

## How it is built

```
src/
├── data/       catalog (ids, names, prices), sort and order-summary calculators, users, customer factory
├── pages/      page objects with data-test locators (getters, so they are created lazily)
└── fixtures/   app.ts: steps and validations; test.ts: exposes each one as a Playwright fixture
tests/          one spec per area, known-issues.spec.ts, visual.spec.ts and __screenshots__/
```

Steps and validations are fixtures, so a spec asks only for what it uses and reads as arrange → act → validate:

```ts
test('should charge the item total plus 8% tax for two products @smoke', async ({
  seedCart,
  startCheckout,
  fillCustomer,
  validateOrderSummary,
  finishOrder,
  validateOrderComplete,
}) => {
  await seedCart([backpack, bikeLight]);
  await startCheckout();
  await fillCustomer(buildCustomer());

  await validateOrderSummary([backpack, bikeLight]);
  await finishOrder();
  await validateOrderComplete();
});
```

`validateOrderSummary` computes the expected totals in cents from the catalog (`$39.98 + 8% = $3.20 → $43.18`) and compares them with the screen.

## Test data and state

- **Session without the login form:** SauceDemo keeps the session in the `session-username` cookie. `signInAs(user)` sets it directly, so only the login specs go through the form.
- **Cart seeded, not clicked:** the cart lives in `localStorage` (`cart-contents`). `seedCart(products)` writes it, the same way an API would seed data, so checkout tests do not depend on the add-to-cart UI.
- **Isolated:** every test runs in a fresh browser context, so there is nothing to clean up between tests.
- **Customers** come from Faker. Expected product data comes from the catalog in [`src/data/products.ts`](src/data/products.ts).

## Engineering notes

- **A navigation race made tests flaky.** After clicking a product, the details check could run while the inventory was still on screen and match 6 product names. `openProduct` now waits for the details URL, and the validation checks the URL first. The fix was stress-tested with 5 repetitions in a row, without retries.
- **Visual baselines and WebKit run in Docker.** WebKit needs system libraries that are not on every machine, and screenshots differ between operating systems. Both run in the official `mcr.microsoft.com/playwright` image, locally (`npm run test:docker`) and in CI, so the baselines match everywhere.
- **The visual check can fail.** Compared with the standard baseline, the `visual_user` inventory differs by 34,879 pixels (3%, above the 1% threshold).
- **A `data-test` attribute is not always the control.** The menu's `open-menu` is the icon image. The suite clicks the button by its accessible name instead.

## Running locally

**Requirements:** Node 24 (`nvm use`). Docker for WebKit and visual tests.

```bash
nvm use
npm install
npx playwright install chromium firefox
npm run test:local              # Chromium and Firefox on this machine
npm run test:smoke              # @smoke only
npm run test:docker             # every browser, mobile and visual, in the Playwright image
npm run test:update-snapshots   # regenerate visual baselines (in Docker)
npm run report                  # open the HTML report
```

Locally, the suite uses 2 workers and the Docker container is limited to 3 GB of memory, so a run does not freeze the machine. Change them with `PW_WORKERS` and `DOCKER_MEMORY`, for example `PW_WORKERS=4 DOCKER_MEMORY=4g npm run test:docker`.

## CI

[`.github/workflows/e2e.yml`](.github/workflows/e2e.yml):

1. **Quality:** lint, typecheck, format.
2. **E2E:** a matrix job per project (chromium, firefox, webkit, mobile-chrome, visual) inside the Playwright image, one retry in CI, with traces, screenshots and videos kept on failure.
3. **Report:** the blob reports are merged into a single HTML report, published to GitHub Pages on `main`.

It runs on every push and pull request, and every night, so changes to the public site show up.

## Conventions

- Code, test names, commits and docs are in English.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org), enforced by commitlint.
- The pre-commit hook runs lint, typecheck and the format check.

## Author

**Lara Lopes**, QA Engineer · [LinkedIn](https://linkedin.com/in/laraalexandralopes) · [GitHub](https://github.com/LaraAlexLopes)

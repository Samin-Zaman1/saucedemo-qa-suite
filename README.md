# SauceDemo QA Suite

[![Playwright Tests](https://github.com/Samin-Zaman1/saucedemo-qa-suite/actions/workflows/playwright.yml/badge.svg)](https://github.com/Samin-Zaman1/saucedemo-qa-suite/actions/workflows/playwright.yml)

Playwright + TypeScript end-to-end tests for [saucedemo.com](https://www.saucedemo.com), plus API tests for [reqres.in](https://reqres.in). The suite uses the Page Object Model and custom fixtures. GitHub Actions runs it in Chromium, Firefox and WebKit on every push and pull request.

**[View the latest test report](https://samin-zaman1.github.io/saucedemo-qa-suite/)**, published from `main` on every run.

## What's covered

71 tests across 9 spec files. The 58 UI tests run in all three browsers and the 13 API tests run once, which makes 187 test runs per CI pass.

| Area | Spec | What the tests check |
| --- | --- | --- |
| Login | `tests/login.spec.ts` | valid login, locked-out user, blank credentials, wrong password, whitespace-only username |
| Login guard and menu | `tests/navigation.spec.ts` | every protected page sends a logged-out visitor to login with an error; logout; the back button and other tabs after logout; All Items, About, closing the menu, Reset App State; the cart is kept across logout and login; footer social links and copyright |
| Product details | `tests/product-details.spec.ts` | every product page matches its card (name, price, description, image); add and remove on the product page; an item added there shows in the cart; direct links to a product; unknown product IDs |
| Cart | `tests/cart.spec.ts` | add and remove on the products page; the cart lists exactly what was added; remove from the cart page; the cart survives navigation |
| Checkout | `tests/checkout.spec.ts` | full purchase to the confirmation page; item total + 8% tax = grand total; each required field blocks checkout; cancelling at either step keeps the cart |
| Sorting | `tests/sorting.spec.ts` | the default order, and all four sort options give a correctly ordered list without adding or dropping products |
| Known bugs | `tests/known-bugs.spec.ts` | the 14 defects in the first table below, plus a full purchase on the deliberately slow account |
| Users API | `tests/users-api.spec.ts` | list with paging, a page past the end, get, 404 for a missing user, create, update (PUT and PATCH), delete; an empty-body create (a known bug) |
| Auth API | `tests/auth-api.spec.ts` | login and register return a token; both reject a missing password with 400 |

## Bugs found

SauceDemo ships test accounts with deliberate defects, and the suite found more on the main account. Each bug below was reproduced and is covered by an expected-failure test, which asserts the **correct** behaviour and is marked `test.fail()`:

- While the bug exists, the run stays green.
- If the bug is ever fixed, the test passes unexpectedly and the run goes red. That way the fix gets noticed and the test can become a normal one.

| Account | Defect |
| --- | --- |
| `standard_user` | With every product except the backpack in the cart, the overview shows **"Item total: $99.94999999999999"**: a floating-point sum displayed without rounding. This is on the main happy path. |
| `standard_user` | **An empty cart can be checked out**: the overview shows "Total: $0.00" and Finish places the order |
| `standard_user` | Reset App State empties the cart, but products that were in it still show "Remove" until the page is reloaded |
| `standard_user` | An unknown product ID (`inventory-item.html?id=999`) shows "ITEM NOT FOUND" but still lists a price of "$√-1" and an Add to cart button |
| `problem_user` | All six products show the same 404 placeholder image |
| `problem_user` | Sorting has no effect |
| `problem_user` | Only some "Add to cart" buttons work; the badge stops at 2 of 6 |
| `problem_user` | "Remove" on the products page does nothing |
| `problem_user` | Typing in Last Name overwrites First Name, so checkout can never pass validation |
| `error_user` | Sorting raises a "Sorting is broken!" alert and leaves the list unsorted |
| `error_user` | A blank last name passes validation |
| `error_user` | "Finish" does nothing; the order is never placed |
| `visual_user` | Product list prices are random and change on every sort; the cart charges the real price |
| `visual_user` | The backpack image is the 404 placeholder |

One bug is in the API:

| Endpoint | Defect |
| --- | --- |
| `POST /api/users` | An empty body is accepted with 201 Created; there is no validation |

Each bug carries a `known bug` annotation, visible next to the test in the HTML report.

## Design decisions

- **Page Object Model.** `pages/` holds one class per screen or shared part of the page: `LoginPage`, `InventoryPage`, `ProductPage`, `CartPage`, `CheckoutPage`, `SideMenu` and `Footer`. A UI change is then fixed in one place. Products are found by their visible name (`inventoryPage.addToCart('Sauce Labs Backpack')`), not by generated IDs.
- **Fixtures for shared setup.** `fixtures/index.ts` provides each page object, with `loginPage` already navigated. Login stays explicit in each spec, because different tests need different accounts.
- **Assertions derive expectations, not snapshots.**
  - The sorting tests compute the expected order from the prices and names on screen.
  - The checkout test recomputes the item total, tax and grand total from the listed prices.
  - Each product page is compared against its own card.

  A catalogue change won't break these tests, but a wrong calculation will.
- **Money in whole cents.** `data/money.ts` converts prices to integer cents before comparing, so the tests don't inherit the floating-point error they caught in the app.
- **No sleeps.** The deliberately slow `performance_glitch_user` completes a purchase through Playwright's auto-waiting alone. Where a list is read in one go (`allTextContents()`, `evaluateAll()`), which doesn't wait, `inventoryPage.waitForProducts()` first waits for it to render. Without that wait, a test can read an empty list: a sorting test then fails at random, and a bug test can pass by accident.
- **Flakiness fixed at the cause, not with retries.** In Firefox and WebKit, the header re-renders right after a navigation or a cart change. That can snap the side menu shut while it slides open. `SideMenu` therefore treats "open the menu and click an item" as one step and repeats it if the click never landed. Each test was then run several times per browser to confirm it is stable.
- **Locator priority.** `getByRole` and `getByPlaceholder` first; `getByTestId` where there's no stable accessible name. The product page reuses the product list's `data-test` names, so its locators are scoped to the details panel.
- **Every protected page is tested logged-out**, not just the products page: a missing guard on one route is a real security gap.
- **API clients as page objects.** `pages/UsersApi.ts` and `pages/AuthApi.ts` wrap the reqres endpoints the same way UI page objects wrap screens. They share their connection setup in `pages/ReqresClient.ts`.
  - The key comes from the environment. Without it, the API tests are skipped (for example on fork PRs, which don't receive secrets).
  - The API specs run once in their own `api` project, not once per browser.
  - Tracing is off for them, because traces record request headers and the report is public.

## CI

`.github/workflows/playwright.yml` runs on every push and pull request to `main`:

1. Typecheck.
2. Run the API tests once, and the UI tests in Chromium, Firefox and WebKit.
3. Upload the HTML report as an artifact. On `main`, also publish it to GitHub Pages.

The job runs in Playwright's official Docker image, which already has all three browsers and their system libraries, so CI doesn't spend time installing them.

Failures also appear as inline annotations on the pull request.

## Run locally

```bash
npm ci
npx playwright install chromium firefox webkit
cp .env.example .env    # add your reqres.in API key (optional; API tests skip without it)
npm test                # everything: API once, UI in all three browsers
npm run test:chromium   # quicker: API + UI in Chromium only
npm run test:api        # API tests only
npm run typecheck       # tsc --noEmit
npm run report          # open the last HTML report
```

In CI the key is read from the `REQRES_API_KEY` repository secret.

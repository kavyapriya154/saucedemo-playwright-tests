# SauceDemo – Playwright + TypeScript Test Automation

UI automation for the [SauceDemo](https://www.saucedemo.com) web shop, built with Playwright Test and TypeScript using the Page Object Model.

- **Test design and test cases:** [`docs/TEST_DESIGN.md`](docs/TEST_DESIGN.md)
- **Automated cases:** TC-CHK-01 (two-item checkout with correct item total, tax and total) and TC-LOG-02 (locked-out user is rejected)

## Project structure

```
├── docs/TEST_DESIGN.md         # Test description, strategy, rationale, test cases
├── playwright.config.ts        # Browsers, baseURL, retries, reporting, traces
├── src/
│   ├── pages/                  # Page objects
│   │   ├── BasePage.ts         # Shared title + cart badge
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   └── CheckoutPages.ts    # Info, Overview, Complete
│   ├── fixtures/test.ts        # Injects page objects into tests
│   ├── data/testData.ts        # Users, products, customer, messages
│   └── utils/price.ts          # Price parsing helpers
├── tests/
│   ├── checkout.spec.ts        # TC-CHK-01
│   └── login.spec.ts           # TC-LOG-02
└── .github/workflows/playwright.yml  # CI pipeline
```

## Setup

Requires Node.js 18+ and Google Chrome.

```bash
npm install
```

## Running tests

```bash
npx playwright test --project=chrome            # headless, installed Chrome
npx playwright test --headed --project=chrome   # visible browser
npx playwright test --grep @P1                  # run by tag
npx playwright show-report                      # open the HTML report
```

On Windows PowerShell use `npm.cmd` / `npx.cmd`. Other projects: `edge` (installed Edge), and `chromium` / `firefox` (Playwright-bundled browsers, used in CI; install with `npx playwright install chromium firefox`).

## Design decisions

| Decision | Reason |
|---|---|
| Page Object Model + fixtures | Locators in one place; tests read like the written test cases. |
| `data-test` attributes via `getByTestId` | Dedicated test hooks are more stable than styling classes. |
| `test.step()` per written step | HTML report matches `docs/TEST_DESIGN.md` step by step. |
| Totals calculated at runtime | Item total, tax and total are verified as calculations, not hard-coded values. |
| Web-first assertions, no sleeps | Playwright auto-waits for the UI. |
| Trace and screenshot on failure | Fast diagnosis locally and in CI. |

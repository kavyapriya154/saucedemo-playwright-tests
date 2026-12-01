# Test Design – SauceDemo Web Shop

| Item | Detail |
|---|---|
| Application under test | SauceDemo (Swag Labs) – `https://www.saucedemo.com` |
| Automation stack | Playwright Test + TypeScript, Page Object Model |
| Author | Kavya Priya |
| Version | 1.0 |

---

## 1. Test Case Description – What will be tested

SauceDemo is an online shop. Its business value comes from a customer being able to **log in, choose products, put them in the cart and complete an order at the correct price**. Only valid, active users should get in. The features in scope are:

| # | Feature | Why it matters to the business |
|---|---|---|
| 1 | Login / Authentication | Gatekeeper to the whole shop; must let valid users in and keep blocked users out. |
| 2 | Product catalogue (list, sort, details) | How customers find and compare products. |
| 3 | Shopping Cart | Holds the customer's selection; the cart count drives checkout. |
| 4 | Checkout (information, overview, completion) | Converts the cart into revenue; calculates item total, tax and total. |
| 5 | Session / Logout | Protects the account after use and on shared devices. |

**Out of scope:** payment processing (the site uses a fake card), shipping, back-office, performance/load, visual pixel comparison, accessibility audit.

**Demo accounts** (published on the login page, password `secret_sauce`): `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`. Each simulates a different behaviour and is used as test data below.

---

## 2. Test Strategy – How it will be tested

### 2.1 Risk-based prioritisation
Each feature is scored on **business impact × likelihood of failure** (1–3 each):

| Feature | Impact | Likelihood | Risk score | Priority |
|---|---|---|---|---|
| Checkout (totals, order completion) | 3 | 3 | 9 | P1 |
| Login | 3 | 2 | 6 | P1 |
| Shopping Cart | 3 | 2 | 6 | P1 |
| Product catalogue | 2 | 2 | 4 | P2 |
| Session / Logout | 2 | 1 | 2 | P2 |

P1 cases run on every commit (smoke); P2 in daily regression.

### 2.2 Test design techniques
- **Equivalence partitioning** – valid user, locked user, wrong password, unknown user.
- **Boundary / empty values** – empty username, empty password, empty checkout fields.
- **State transition** – logged out → logged in → logged out; empty cart → items → order complete → empty cart.
- **Decision table** – checkout form: which missing field produces which error.
- **Error guessing** – opening protected pages directly by URL, checking out with an empty cart.

### 2.3 Test levels and approach
- **UI end-to-end (automated, Playwright)** for P1 journeys where the business rule is only visible through the UI (order totals, login blocking).
- **Manual exploratory** for visual and low-risk P2 checks (e.g. `problem_user` and `visual_user` glitches).
- Assertions check **data and behaviour**, not just visibility. The checkout test *calculates* the expected item total from the prices shown on the products page, then checks tax (8 %) and total, instead of comparing against hard-coded numbers.

### 2.4 Tooling choices and rationale
| Choice | Rationale |
|---|---|
| **Playwright** | Built-in auto-waiting removes most flakiness; one API for Chrome, Edge, Chromium and Firefox; trace viewer and screenshots on failure; parallel runs out of the box. |
| **TypeScript** | Static typing catches locator and method mistakes at compile time; better IDE support and maintainability. |
| **Page Object Model + custom fixtures** | Locators live in one place, so a UI change is a one-line fix; fixtures inject page objects so tests read like the written test cases. |
| **`data-test` attributes (`getByTestId`)** | SauceDemo exposes dedicated test hooks; they are more stable than CSS styling classes or text. |
| **`test.step()`** | Each written step maps 1:1 to a reported step, giving traceability from this document to the HTML report. |
| **Test data in one file** | Users, products and customer details can change without touching test logic. |
| **Environment via `BASE_URL`** | Same suite can run against another environment without code changes. |
| **GitHub Actions** | Suite runs on every push; the HTML report is uploaded as an artifact. |

### 2.5 Environment and data
- Browsers: Google Chrome (primary, local), Chromium and Firefox (CI).
- Each test starts in a fresh browser context (clean cookies and cart), so tests are independent and can run in parallel.

### 2.6 Entry / exit criteria
- **Entry:** site reachable at `BASE_URL`; demo accounts available.
- **Exit:** all P1 cases pass; failures recorded with trace and screenshot.

### 2.7 Risks and mitigations
| Risk | Mitigation |
|---|---|
| Catalogue prices change | Prices are read at runtime, not hard-coded. |
| Tax rate changes | Rate held in one place (`testData.ts`) and documented as an assumption. |
| Timing / slow responses (`performance_glitch_user`) | Playwright web-first assertions with auto-wait, no fixed sleeps. |
| Public site unavailable | `BASE_URL` makes the suite environment-agnostic. |

---

## 3. Rationale – Why these tests

- **Checkout is P1** because it is the revenue path. A wrong item total, tax or total directly loses money or customer trust, and the overview page contains real business logic (sum of prices, 8 % tax, total = item total + tax).
- **Login is P1** because it is the security gate. Blocking a locked account is as important as admitting a valid one; a locked user getting in is a security defect.
- **Cart is P1** because checkout depends on it being correct.
- **Catalogue and Logout are P2**: important, but failures are visible quickly and do not directly cost money.

### 3.1 Cases selected for automation (live coding)
| ID | Why it was chosen |
|---|---|
| **TC-CHK-01** | Covers the complete revenue journey (login → add products → cart → checkout → confirmation) in one test and verifies the business calculation of item total, tax and total. Highest risk, high value, stable and repeatable. |
| **TC-LOG-02** | Security-relevant negative case. Verifies the locked-out message *and* that the user cannot reach the products page. Independent of other tests. |

Together they show a positive end-to-end flow and a negative security check.

---

## 4. Test Cases

Legend – **Type:** Pos = positive, Neg = negative, Edge = edge/boundary. ✅ = automated in this repo.

### 4.1 Login (LOG)

| ID | Title | Type | Pri | Steps | Expected result |
|---|---|---|---|---|---|
| TC-LOG-01 | Valid login | Pos | P1 | 1. Open login page. 2. Enter `standard_user` / `secret_sauce`. 3. Click Login. | Products page opens with title "Products" and 6 products. |
| **TC-LOG-02** ✅ | **Locked-out user is rejected** | Neg | P1 | See detailed case below. | See below. |
| TC-LOG-03 | Wrong password | Neg | P1 | 1. Enter `standard_user` / `wrong_pass`. 2. Click Login. | Error: username and password do not match any user; stays on login page. |
| TC-LOG-04 | Empty username | Neg | P2 | 1. Leave username empty, enter a password. 2. Click Login. | Error: "Username is required". |
| TC-LOG-05 | Empty password | Neg | P2 | 1. Enter username, leave password empty. 2. Click Login. | Error: "Password is required". |
| TC-LOG-06 | Protected page without login | Neg | P1 | 1. In a new session open `/inventory.html` directly. | Redirected to login with an error that the page needs login. |
| TC-LOG-07 | Error message can be dismissed | Edge | P3 | 1. Trigger any login error. 2. Click the × on the message. | Message disappears; fields remain usable. |

#### TC-LOG-02 – Locked-out user is rejected (detailed)
- **Priority / Type:** P1 / Negative (security)
- **Preconditions:** Logged out, fresh session.
- **Test data:** Username `locked_out_user`, password `secret_sauce` (correct password).

| Step | Action | Expected result |
|---|---|---|
| 1 | Open the login page. | Username, Password and Login button are displayed. |
| 2 | Log in as `locked_out_user` with the correct password. | Form is submitted. |
| 3 | Check the error message. | Error says the user has been locked out. |
| 4 | Check where the user is. | User stays on the login page; the products page is not shown. |

### 4.2 Product catalogue (INV)

| ID | Title | Type | Pri | Steps | Expected result |
|---|---|---|---|---|---|
| TC-INV-01 | Products list is complete | Pos | P2 | 1. Log in as `standard_user`. | 6 products, each with name, description, price and image. |
| TC-INV-02 | Sort by price low → high | Pos | P2 | 1. Choose "Price (low to high)". | Prices are in ascending order. |
| TC-INV-03 | Sort by name Z → A | Pos | P2 | 1. Choose "Name (Z to A)". | Names are in descending alphabetical order. |
| TC-INV-04 | Product details match list | Pos | P2 | 1. Click a product name. | Details page shows the same name and price as the list. |
| TC-INV-05 | Broken images detected | Edge | P2 | 1. Log in as `problem_user`. | Expected to fail: all products show the same wrong image (known defect user). |

### 4.3 Shopping Cart (CART)

| ID | Title | Type | Pri | Steps | Expected result |
|---|---|---|---|---|---|
| TC-CART-01 | Add product updates badge | Pos | P1 | 1. Click "Add to cart" on one product. | Button changes to "Remove"; cart badge shows 1. |
| TC-CART-02 | Remove from products page | Pos | P1 | 1. Add a product. 2. Click "Remove". | Badge disappears; button returns to "Add to cart". |
| TC-CART-03 | Remove inside cart | Pos | P1 | 1. Add two products. 2. Open cart. 3. Remove one. | One item left; badge shows 1. |
| TC-CART-04 | Cart persists after refresh | Pos | P2 | 1. Add a product. 2. Refresh the page. | Badge still 1; item still in cart. |
| TC-CART-05 | Continue shopping | Pos | P3 | 1. Open cart. 2. Click "Continue Shopping". | Back on products page; cart unchanged. |

### 4.4 Checkout (CHK)

| ID | Title | Type | Pri | Steps | Expected result |
|---|---|---|---|---|---|
| **TC-CHK-01** ✅ | **Two-item checkout with correct totals** | Pos | P1 | See detailed case below. | See below. |
| TC-CHK-02 | First name missing | Neg | P1 | 1. Start checkout. 2. Leave First Name empty, fill the rest. 3. Continue. | Error "First Name is required"; stays on step 1. |
| TC-CHK-03 | Postal code missing | Neg | P1 | 1. Start checkout. 2. Leave Postal Code empty. 3. Continue. | Error "Postal Code is required". |
| TC-CHK-04 | Cancel on overview | Pos | P2 | 1. Reach overview. 2. Click Cancel. | Back on products page; cart still has the items. |
| TC-CHK-05 | Cart is empty after order | Pos | P1 | 1. Complete an order. 2. Open cart. | Cart has no items; no badge. |
| TC-CHK-06 | Checkout with empty cart | Edge | P2 | 1. With an empty cart, open cart and click Checkout. | Expected: checkout blocked. (Site currently allows it – candidate defect.) |

#### TC-CHK-01 – Two-item checkout with correct totals (detailed)
- **Priority / Type:** P1 / Positive (end-to-end revenue path)
- **Preconditions:** Fresh session, empty cart.
- **Test data:** User `standard_user`; products "Sauce Labs Backpack" and "Sauce Labs Bike Light"; customer Test / Shopper / 530001; tax rate 8 %.

| Step | Action | Expected result |
|---|---|---|
| 1 | Log in as `standard_user`. | Products page with title "Products". |
| 2 | Record both product prices and click "Add to cart" on each. | Cart badge shows 2. |
| 3 | Open the cart. | Title "Your Cart"; both products listed. |
| 4 | Click Checkout and enter first name, last name and postal code, then Continue. | Title "Checkout: Overview". |
| 5 | Check the totals. | Both products listed; Item total = sum of the two recorded prices; Tax = 8 % of item total (rounded to cents); Total = item total + tax. |
| 6 | Click Finish. | "Thank you for your order!" shown; cart badge is gone. |

### 4.5 Session (SES)

| ID | Title | Type | Pri | Steps | Expected result |
|---|---|---|---|---|---|
| TC-SES-01 | Logout ends session | Pos | P2 | 1. Log in. 2. Menu → Logout. 3. Browser Back. | Login page shown; products page not accessible. |
| TC-SES-02 | Reset app state | Pos | P3 | 1. Add items. 2. Menu → Reset App State. | Cart badge cleared. |

---

## 5. Traceability – document to code

| Test case | Spec file | Page objects used |
|---|---|---|
| TC-LOG-02 | `tests/login.spec.ts` | `LoginPage`, `InventoryPage` |
| TC-CHK-01 | `tests/checkout.spec.ts` | `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutInfoPage`, `CheckoutOverviewPage`, `CheckoutCompletePage` |

Each step in the detailed tables maps to a `test.step()` with the same wording, so the Playwright HTML report mirrors this document.

## 6. Future work
- Automate the remaining P1 cases (TC-LOG-03, TC-LOG-06, TC-CHK-02/03, TC-CART-01–03) using data-driven tests.
- Log in once and reuse the session (`storageState`) to speed up non-login tests.
- Add visual comparison for `visual_user` and accessibility checks (axe).

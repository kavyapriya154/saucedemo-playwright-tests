import { test, expect } from '../src/fixtures/test';
import { messages, users } from '../src/data/testData';

/**
 * TC-LOG-02 – A locked-out user cannot log in.
 * Steps mirror docs/TEST_DESIGN.md section 4.1.
 */
test.describe('Login', () => {
  test(
    'TC-LOG-02: Locked-out user is rejected and cannot reach the products page',
    { tag: ['@P1', '@negative', '@security'] },
    async ({ page, loginPage, inventoryPage }) => {
      await test.step('1. Open the login page', async () => {
        await loginPage.goto();
        await expect(loginPage.usernameInput).toBeVisible();
        await expect(loginPage.passwordInput).toBeVisible();
        await expect(loginPage.loginButton).toBeVisible();
      });

      await test.step('2. Log in as locked_out_user with the correct password', async () => {
        await loginPage.login(users.lockedOut.username, users.lockedOut.password);
      });

      await test.step('3. Error message says the user is locked out', async () => {
        await expect(loginPage.errorMessage).toBeVisible();
        await expect(loginPage.errorMessage).toContainText(messages.lockedOut);
      });

      await test.step('4. User stays on the login page; products are not shown', async () => {
        await expect(page).not.toHaveURL(/inventory\.html/);
        await expect(loginPage.loginButton).toBeVisible();
        await expect(inventoryPage.items).toHaveCount(0);
      });
    },
  );
});

import { test, expect } from '../src/fixtures/test';
import { checkoutData, messages, users } from '../src/data/testData';
import { roundMoney } from '../src/utils/price';

/**
 * TC-CHK-01 – Standard user buys two products and all totals are correct.
 * Steps mirror docs/TEST_DESIGN.md section 4.4.
 */
test.describe('Checkout', () => {
  test(
    'TC-CHK-01: Two-item checkout calculates item total, tax and total correctly',
    { tag: ['@P1', '@positive', '@e2e'] },
    async ({
      loginPage,
      inventoryPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      const [first, second] = checkoutData.products;
      // Prices are read from the products page at runtime, not hard-coded,
      // so the test stays valid if catalogue prices change.
      let expectedItemTotal = 0;

      await test.step('1. Log in as standard_user', async () => {
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.title).toHaveText('Products');
      });

      await test.step(`2. Record prices and add "${first}" and "${second}" to the cart`, async () => {
        expectedItemTotal = roundMoney(
          (await inventoryPage.getPrice(first)) + (await inventoryPage.getPrice(second)),
        );
        await inventoryPage.addToCart(first);
        await inventoryPage.addToCart(second);
        await expect(inventoryPage.cartBadge).toHaveText('2');
      });

      await test.step('3. Open the cart and check both products are listed', async () => {
        await inventoryPage.openCart();
        await expect(cartPage.title).toHaveText('Your Cart');
        await expect(cartPage.itemNames).toHaveText([first, second]);
      });

      await test.step('4. Checkout and enter customer information', async () => {
        await cartPage.checkoutButton.click();
        const { firstName, lastName, postalCode } = checkoutData.customer;
        await checkoutInfoPage.fill(firstName, lastName, postalCode);
        await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');
      });

      await test.step('5. Overview shows correct item total, tax and total', async () => {
        await expect(checkoutOverviewPage.itemNames).toHaveText([first, second]);

        const itemTotal = await checkoutOverviewPage.getItemTotal();
        const tax = await checkoutOverviewPage.getTax();
        const total = await checkoutOverviewPage.getTotal();

        expect(itemTotal).toBe(expectedItemTotal);
        expect(tax).toBe(roundMoney(itemTotal * checkoutData.taxRate));
        expect(total).toBe(roundMoney(itemTotal + tax));
      });

      await test.step('6. Finish the order and see the confirmation', async () => {
        await checkoutOverviewPage.finishButton.click();
        await expect(checkoutCompletePage.header).toContainText(messages.orderComplete);
        await expect(checkoutCompletePage.cartBadge).toHaveCount(0);
      });
    },
  );
});

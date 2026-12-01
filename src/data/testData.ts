/**
 * Test data for the automated cases. Kept separate from tests so data
 * can change without touching test logic.
 * SauceDemo publishes these demo accounts on its login page.
 */
export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
} as const;

// TC-CHK-01
export const checkoutData = {
  products: ['Sauce Labs Backpack', 'Sauce Labs Bike Light'],
  customer: { firstName: 'Test', lastName: 'Shopper', postalCode: '530001' },
  taxRate: 0.08, // business rule observed on the site: tax = 8% of item total
} as const;

/** Expected UI messages, as case-insensitive patterns. */
export const messages = {
  lockedOut: /sorry, this user has been locked out/i,
  orderComplete: /thank you for your order/i,
} as const;

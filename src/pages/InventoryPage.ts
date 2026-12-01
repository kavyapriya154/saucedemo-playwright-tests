import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

/** Products list shown after login. */
export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly items: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.locator('.inventory_item');
  }

  /** The product card for a given product name. */
  item(name: string): Locator {
    return this.items.filter({ has: this.page.locator('.inventory_item_name', { hasText: name }) });
  }

  async getPrice(name: string): Promise<number> {
    return parsePrice(await this.item(name).locator('.inventory_item_price').textContent());
  }

  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}

import { type Locator, type Page } from '@playwright/test';

export type SortOption =
  | 'Name (A to Z)'
  | 'Name (Z to A)'
  | 'Price (low to high)'
  | 'Price (high to low)';

export class InventoryPage {
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemDescriptions: Locator;
  readonly itemImages: Locator;
  readonly sortSelect: Locator;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;

  constructor(private readonly page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemDescriptions = page.getByTestId('inventory-item-desc');
    this.itemImages = page.locator('.inventory_item_img img');
    this.sortSelect = page.getByRole('combobox', { name: 'Sort products' });
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
  }

  /** The product card for one item, so its buttons can be found by visible text. */
  item(name: string): Locator {
    return this.page.getByTestId('inventory-item').filter({ hasText: name });
  }

  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }

  /**
   * Waits until the product list has rendered. Call it before reading the list
   * with allTextContents() or evaluateAll(): unlike expect(), those don't wait,
   * and right after login they can return an empty list.
   */
  async waitForProducts(): Promise<void> {
    await this.itemNames.first().waitFor();
  }

  /** Opens a product's detail page by clicking its name. */
  async openProduct(name: string): Promise<void> {
    // The name sits inside a title link; click the link itself, which is what navigates.
    await this.item(name).getByTestId(/^item-\d+-title-link$/).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption({ label: option });
  }

  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }
}

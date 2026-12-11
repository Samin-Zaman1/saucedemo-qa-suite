import { type Locator, type Page } from '@playwright/test';

/** A single product's detail page (inventory-item.html?id=N). */
export class ProductPage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(private readonly page: Page) {
    // The detail page reuses the product list's data-test names, and the URL
    // changes before it renders, so scope to the details panel: these locators
    // can then only ever match the detail page.
    const details = page.locator('.inventory_details');
    this.name = details.getByTestId('inventory-item-name');
    this.description = details.getByTestId('inventory-item-desc');
    this.price = details.getByTestId('inventory-item-price');
    this.image = details.locator('img.inventory_details_img');
    this.addToCartButton = details.getByRole('button', { name: 'Add to cart' });
    this.removeButton = details.getByRole('button', { name: 'Remove' });
    this.backButton = page.getByRole('button', { name: 'Back to products' });
  }

  async goto(id: number): Promise<void> {
    await this.page.goto(`/inventory-item.html?id=${id}`);
  }
}

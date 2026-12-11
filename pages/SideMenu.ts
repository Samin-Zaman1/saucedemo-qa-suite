import { expect, type Locator, type Page } from '@playwright/test';

/** The burger menu available on every page after login. */
export class SideMenu {
  readonly openButton: Locator;
  readonly closeButton: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetLink: Locator;

  constructor(private readonly page: Page) {
    this.openButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeButton = page.getByRole('button', { name: 'Close Menu' });
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetLink = page.getByTestId('reset-sidebar-link');
  }

  /** Opens the menu, unless it is already open, and waits for its links. */
  async open(): Promise<void> {
    if (!(await this.logoutLink.isVisible())) {
      await this.openButton.click();
    }
    await expect(this.logoutLink).toBeVisible();
  }

  /** Opens the menu and closes it again with its X button. */
  async openAndClose(): Promise<void> {
    await this.choose(this.closeButton);
  }

  async logout(): Promise<void> {
    await this.choose(this.logoutLink);
  }

  async resetAppState(): Promise<void> {
    await this.choose(this.resetLink);
  }

  async goToAllItems(): Promise<void> {
    await this.choose(this.allItemsLink);
  }

  /**
   * Opens the menu and clicks one of its links, as a single retryable step.
   * Right after a navigation or a cart change the page re-renders its header,
   * which can snap a half-open menu shut and detach the link mid-click (seen
   * in WebKit). A click that never landed is safe to repeat, so start over.
   */
  private async choose(link: Locator): Promise<void> {
    await expect(async () => {
      await this.open();
      await link.click({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }
}

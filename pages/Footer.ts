import { type Locator, type Page } from '@playwright/test';

export class Footer {
  readonly x: Locator;
  readonly facebook: Locator;
  readonly linkedin: Locator;
  readonly copyright: Locator;

  constructor(page: Page) {
    const footer = page.getByRole('contentinfo');
    this.x = footer.getByRole('link', { name: 'X', exact: true });
    this.facebook = footer.getByRole('link', { name: 'Facebook' });
    this.linkedin = footer.getByRole('link', { name: 'LinkedIn' });
    this.copyright = page.getByTestId('footer-copy');
  }
}

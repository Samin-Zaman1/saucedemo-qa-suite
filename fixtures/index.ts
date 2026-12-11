import { test as base, expect, type TestInfo } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { SideMenu } from '../pages/SideMenu';
import { Footer } from '../pages/Footer';
import { UsersApi } from '../pages/UsersApi';
import { AuthApi } from '../pages/AuthApi';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  sideMenu: SideMenu;
  footer: Footer;
  usersApi: UsersApi;
  authApi: AuthApi;
};

// Secrets aren't available to fork PRs, so skip API tests instead of failing the run.
const skipWithoutApiKey = (testInfo: TestInfo) =>
  testInfo.skip(!process.env.REQRES_API_KEY, 'REQRES_API_KEY is not set');

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  sideMenu: async ({ page }, use) => {
    await use(new SideMenu(page));
  },
  footer: async ({ page }, use) => {
    await use(new Footer(page));
  },
  usersApi: async ({ request }, use, testInfo) => {
    skipWithoutApiKey(testInfo);
    await use(new UsersApi(request));
  },
  authApi: async ({ request }, use, testInfo) => {
    skipWithoutApiKey(testInfo);
    await use(new AuthApi(request));
  },
});

export { expect };

import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

test.describe('Pages that need a login', () => {
    // Without a session, every page except login must send you back to it.
    const protectedPages = ['/inventory.html', '/inventory-item.html?id=4', '/cart.html', '/checkout-step-one.html', '/checkout-step-two.html', '/checkout-complete.html'];

    for (const path of protectedPages) {
        test(`${path} redirects to login when logged out`, async ({ page, loginPage }) => {
            await page.goto(path);
            const pathname = path.split('?')[0];
            await expect(loginPage.error).toHaveText(
                `Epic sadface: You can only access '${pathname}' when you are logged in.`,
            );
            await expect(loginPage.loginButton).toBeVisible();
        });
    }
});

test.describe('Side menu', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.login(USERS.standard, PASSWORD);
    });

    test('logout returns to the login page', async ({ page, sideMenu, loginPage }) => {
        await sideMenu.logout();
        await expect(page).toHaveURL('/');
        await expect(loginPage.loginButton).toBeVisible();
    });

    test('after logout, the back button does not reopen the products page', async ({ page, sideMenu, loginPage, inventoryPage }) => {
        await sideMenu.logout();
        await expect(loginPage.loginButton).toBeVisible();

        await page.goBack();
        await expect(loginPage.error).toContainText('when you are logged in');
        await expect(inventoryPage.itemNames).toHaveCount(0);
    });

    test('logout ends the session for the whole browser, not just the tab', async ({ page, sideMenu, loginPage }) => {
        await sideMenu.logout();
        await expect(loginPage.loginButton).toBeVisible();

        const otherTab = await page.context().newPage();
        await otherTab.goto('/inventory.html');
        await expect(otherTab.getByTestId('error')).toContainText('when you are logged in');
    });

    test('All Items returns to the products page from the cart', async ({ page, inventoryPage, sideMenu }) => {
        await inventoryPage.openCart();
        await expect(page).toHaveURL(/cart/);

        await sideMenu.goToAllItems();
        await expect(page).toHaveURL(/inventory\.html/);
    });

    test('About links to the Sauce Labs website', async ({ sideMenu }) => {
        // Check the link rather than follow it: an external site isn't part of this app.
        await sideMenu.open();
        await expect(sideMenu.aboutLink).toHaveAttribute('href', 'https://saucelabs.com/');
    });

    test('the menu closes again', async ({ sideMenu }) => {
        await sideMenu.openAndClose();
        await expect(sideMenu.logoutLink).toBeHidden();
    });

    test('Reset App State empties the cart', async ({ inventoryPage, cartPage, sideMenu }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await inventoryPage.addToCart('Sauce Labs Bike Light');
        await expect(inventoryPage.shoppingCartBadge).toHaveText('2');

        await sideMenu.resetAppState();
        await expect(inventoryPage.shoppingCartBadge).toHaveCount(0);

        await inventoryPage.openCart();
        await expect(cartPage.itemNames).toHaveCount(0);
    });

    test('the cart is kept after logging out and back in', async ({ loginPage, inventoryPage, sideMenu }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await sideMenu.logout();

        await loginPage.login(USERS.standard, PASSWORD);
        await expect(inventoryPage.shoppingCartBadge).toHaveText('1');
    });
});

test.describe('Footer', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.login(USERS.standard, PASSWORD);
    });

    test('social links point to the Sauce Labs accounts and open safely in a new tab', async ({ footer }) => {
        const links = [
            { link: footer.x, href: 'https://x.com/saucelabs' },
            { link: footer.facebook, href: 'https://www.facebook.com/saucelabs' },
            { link: footer.linkedin, href: 'https://www.linkedin.com/company/sauce-labs/' },
        ];
        for (const { link, href } of links) {
            await expect(link).toHaveAttribute('href', href);
            await expect(link).toHaveAttribute('target', '_blank');
            await expect(link).toHaveAttribute('rel', /noreferrer/);
        }
    });

    test('shows the copyright notice', async ({ footer }) => {
        await expect(footer.copyright).toHaveText(/© \d{4} Sauce Labs\. All Rights Reserved\./);
    });
});

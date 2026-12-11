import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

test.describe('Product details', () => {
    test.beforeEach(async ({ loginPage, inventoryPage }) => {
        await loginPage.login(USERS.standard, PASSWORD);
        await inventoryPage.waitForProducts();
    });

    test('every product page matches its card on the products page', async ({ page, inventoryPage, productPage }) => {
        const names = await inventoryPage.itemNames.allTextContents();
        const prices = await inventoryPage.itemPrices.allTextContents();
        const descriptions = await inventoryPage.itemDescriptions.allTextContents();
        expect(names.length).toBeGreaterThan(0);

        for (const [i, name] of names.entries()) {
            await inventoryPage.openProduct(name);
            await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
            await expect(productPage.name).toHaveText(name);
            await expect(productPage.price).toHaveText(prices[i]);
            await expect(productPage.description).toHaveText(descriptions[i]);
            await expect(productPage.image).toHaveAttribute('alt', name);

            await productPage.backButton.click();
            await expect(page).toHaveURL(/inventory\.html/);
        }
    });

    test('adding and removing on the product page updates the cart badge', async ({ inventoryPage, productPage }) => {
        await inventoryPage.openProduct('Sauce Labs Bolt T-Shirt');

        await productPage.addToCartButton.click();
        await expect(inventoryPage.shoppingCartBadge).toHaveText('1');
        await expect(productPage.removeButton).toBeVisible();

        await productPage.removeButton.click();
        await expect(inventoryPage.shoppingCartBadge).toHaveCount(0);
        await expect(productPage.addToCartButton).toBeVisible();
    });

    test('an item added on its product page is in the cart and marked on the products page', async ({ inventoryPage, productPage, cartPage }) => {
        await inventoryPage.openProduct('Sauce Labs Onesie');
        await productPage.addToCartButton.click();
        await productPage.backButton.click();

        await expect(
            inventoryPage.item('Sauce Labs Onesie').getByRole('button', { name: 'Remove' }),
        ).toBeVisible();
        await inventoryPage.openCart();
        await expect(cartPage.itemNames).toHaveText(['Sauce Labs Onesie']);
    });

    test('a product page opened by its URL shows that product', async ({ productPage }) => {
        // id=4 is the backpack; linking straight to a product must work, not just clicking through.
        await productPage.goto(4);
        await expect(productPage.name).toHaveText('Sauce Labs Backpack');
        await expect(productPage.price).toHaveText('$29.99');
    });

    test('an unknown product id shows a not-found page', async ({ productPage }) => {
        await productPage.goto(999);
        await expect(productPage.name).toHaveText('ITEM NOT FOUND');
    });
});

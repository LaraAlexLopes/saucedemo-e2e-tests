import { buildCustomer } from '../src/data/customer.factory';
import { products } from '../src/data/products';
import { expect, test } from '../src/fixtures/test';

test.describe('Visual regression', () => {
  test('login page', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveScreenshot('login.png', { fullPage: true });
  });

  test('inventory page', async ({ page, signInAs }) => {
    await signInAs();

    await expect(page).toHaveScreenshot('inventory.png', { fullPage: true });
  });

  test('cart with two products', async ({ page, signInAs, seedCart, openCart }) => {
    await signInAs();
    await seedCart([products.backpack, products.bikeLight]);
    await openCart();

    await expect(page).toHaveScreenshot('cart.png', { fullPage: true });
  });

  test('checkout overview', async ({ page, signInAs, seedCart, startCheckout, fillCustomer }) => {
    await signInAs();
    await seedCart([products.backpack, products.bikeLight]);
    await startCheckout();
    await fillCustomer(buildCustomer({ firstName: 'Ana', lastName: 'Silva', postalCode: '36000' }));

    await expect(page).toHaveScreenshot('checkout-overview.png', { fullPage: true });
  });
});

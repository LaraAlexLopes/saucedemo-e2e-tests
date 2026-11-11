import { catalog, products } from '../src/data/products';
import { test } from '../src/fixtures/test';

const { backpack, bikeLight, onesie } = products;

test.describe('Cart', () => {
  test.beforeEach(async ({ signInAs }) => {
    await signInAs();
  });

  test('should add products and count them in the badge @smoke', async ({
    addToCart,
    validateCartBadge,
    validateInCart,
    validateCartContains,
  }) => {
    await addToCart([backpack, bikeLight]);

    await validateCartBadge(2);
    await validateInCart([backpack, bikeLight]);
    await validateCartContains([backpack, bikeLight]);
  });

  test('should add every product of the catalog', async ({ addToCart, validateCartBadge, validateCartContains }) => {
    await addToCart(catalog);

    await validateCartBadge(catalog.length);
    await validateCartContains(catalog);
  });

  test('should remove a product from the inventory page', async ({
    addToCart,
    removeFromInventory,
    validateCartBadge,
    validateNotInCart,
    validateCartContains,
  }) => {
    await addToCart([backpack, bikeLight]);
    await removeFromInventory([backpack]);

    await validateCartBadge(1);
    await validateNotInCart([backpack]);
    await validateCartContains([bikeLight]);
  });

  test('should remove a product from the cart page', async ({
    seedCart,
    openCart,
    removeFromCart,
    validateCartContains,
  }) => {
    await seedCart([backpack, onesie]);
    await openCart();
    await removeFromCart(onesie);

    await validateCartContains([backpack]);
  });

  test('should keep the cart after reloading the page', async ({
    addToCart,
    reloadPage,
    validateCartBadge,
    validateCartContains,
  }) => {
    await addToCart([backpack, onesie]);
    await reloadPage();

    await validateCartBadge(2);
    await validateCartContains([backpack, onesie]);
  });

  test('should empty the cart when the app state is reset', async ({
    seedCart,
    resetAppState,
    validateCartBadge,
    validateCartContains,
  }) => {
    await seedCart([backpack, bikeLight]);
    await resetAppState();

    await validateCartBadge(0);
    await validateCartContains([]);
  });
});

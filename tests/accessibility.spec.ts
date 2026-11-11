import { buildCustomer } from '../src/data/customer.factory';
import { products } from '../src/data/products';
import { test } from '../src/fixtures/test';

test.describe('Accessibility (axe-core)', () => {
  test('should have no serious or critical violations on the login page', async ({
    page,
    validateNoBlockingA11yViolations,
  }) => {
    await page.goto('/');

    await validateNoBlockingA11yViolations();
  });

  test('should have no serious or critical violations along the purchase flow', async ({
    signInAs,
    seedCart,
    openCart,
    startCheckout,
    fillCustomer,
    validateNoBlockingA11yViolations,
  }) => {
    await signInAs();
    await validateNoBlockingA11yViolations();

    await seedCart([products.backpack]);
    await openCart();
    await validateNoBlockingA11yViolations();

    await startCheckout();
    await validateNoBlockingA11yViolations();

    await fillCustomer(buildCustomer());
    await validateNoBlockingA11yViolations();
  });
});

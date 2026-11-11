import { buildCustomer } from '../src/data/customer.factory';
import { catalog, products } from '../src/data/products';
import { test } from '../src/fixtures/test';

const { backpack, bikeLight, boltShirt, onesie } = products;

test.describe('Checkout', () => {
  test.beforeEach(async ({ signInAs }) => {
    await signInAs();
  });

  const carts = [
    { scenario: 'one product', items: [onesie] },
    { scenario: 'two products @smoke', items: [backpack, bikeLight] },
    { scenario: 'every product', items: catalog },
  ];
  for (const { scenario, items } of carts) {
    test(`should charge the item total plus 8% tax for ${scenario}`, async ({
      seedCart,
      startCheckout,
      fillCustomer,
      validateOrderSummary,
      finishOrder,
      validateOrderComplete,
    }) => {
      await seedCart(items);
      await startCheckout();
      await fillCustomer(buildCustomer());

      await validateOrderSummary(items);
      await finishOrder();
      await validateOrderComplete();
    });
  }

  const missingFields = [
    { field: 'firstName', message: 'First Name is required' },
    { field: 'lastName', message: 'Last Name is required' },
    { field: 'postalCode', message: 'Postal Code is required' },
  ] as const;
  for (const { field, message } of missingFields) {
    test(`should require the ${field}`, async ({ seedCart, startCheckout, fillCustomer, validateCheckoutError }) => {
      await seedCart([boltShirt]);
      await startCheckout();
      await fillCustomer(buildCustomer({ [field]: '' }));

      await validateCheckoutError(message);
    });
  }

  test('should return to the cart when the customer step is cancelled', async ({
    seedCart,
    startCheckout,
    cancelCheckout,
    validateOnPage,
    validateCartContains,
  }) => {
    await seedCart([boltShirt]);
    await startCheckout();
    await cancelCheckout();

    await validateOnPage(/cart\.html$/);
    await validateCartContains([boltShirt]);
  });

  test('should keep the cart when the order is cancelled at the overview', async ({
    seedCart,
    startCheckout,
    fillCustomer,
    cancelOrder,
    validateOnPage,
    validateCartContains,
  }) => {
    await seedCart([backpack, onesie]);
    await startCheckout();
    await fillCustomer(buildCustomer());
    await cancelOrder();

    await validateOnPage(/inventory\.html$/);
    await validateCartContains([backpack, onesie]);
  });
});

import { buildCustomer } from '../src/data/customer.factory';
import { catalog, products } from '../src/data/products';
import { users } from '../src/data/users';
import { test } from '../src/fixtures/test';

const ISSUES = 'https://github.com/LaraAlexLopes/saucedemo-e2e-tests/issues';

const knownIssue = (id: string) => ({
  tag: '@known-issue',
  annotation: { type: 'issue', description: `${ISSUES}/${Number(id.slice(3))}` },
});

test.describe('Known issues', () => {
  test.describe('problem_user', () => {
    test.beforeEach(async ({ signInAs }) => {
      await signInAs(users.problem);
    });

    test('KI-01 should show each product with its own image (#1)', knownIssue('KI-01'), async ({ validateCatalog }) => {
      test.fail();
      await validateCatalog();
    });

    test(
      'KI-02 should sort products by name, Z to A (#2)',
      knownIssue('KI-02'),
      async ({ sortProductsBy, validateSortedBy }) => {
        test.fail();
        await sortProductsBy('za');

        await validateSortedBy('za');
      },
    );

    test(
      'KI-03 should add every product to the cart (#3)',
      knownIssue('KI-03'),
      async ({ addToCart, validateCartBadge }) => {
        test.fail();
        await addToCart(catalog);

        await validateCartBadge(catalog.length);
      },
    );

    test(
      'KI-04 should keep the customer data typed at checkout (#4)',
      knownIssue('KI-04'),
      async ({ seedCart, startCheckout, typeCustomer, validateCustomerForm }) => {
        test.fail();
        const customer = buildCustomer();
        await seedCart([products.backpack]);
        await startCheckout();
        await typeCustomer(customer);

        await validateCustomerForm(customer);
      },
    );
  });

  test.describe('error_user', () => {
    test.beforeEach(async ({ signInAs }) => {
      await signInAs(users.error);
    });

    test(
      'KI-05 should add every product to the cart (#5)',
      knownIssue('KI-05'),
      async ({ addToCart, validateCartBadge }) => {
        test.fail();
        await addToCart(catalog);

        await validateCartBadge(catalog.length);
      },
    );

    test(
      'KI-06 should complete a purchase (#6)',
      knownIssue('KI-06'),
      async ({ seedCart, startCheckout, fillCustomer, finishOrder, validateOrderComplete }) => {
        test.fail();
        await seedCart([products.backpack]);
        await startCheckout();
        await fillCustomer(buildCustomer());
        await finishOrder();

        await validateOrderComplete();
      },
    );
  });

  test(
    'KI-07 performance_glitch_user should log in within 2 seconds (#7)',
    knownIssue('KI-07'),
    async ({ validateLoginFasterThan }) => {
      test.fail();
      await validateLoginFasterThan(users.performanceGlitch, 2_000);
    },
  );

  test(
    'KI-08 visual_user should see the real prices and images (#8)',
    knownIssue('KI-08'),
    async ({ signInAs, validateCatalog }) => {
      test.fail();
      await signInAs(users.visual);

      await validateCatalog();
    },
  );

  test(
    'KI-09 resetting the app state should restore the Add to cart buttons (#9)',
    knownIssue('KI-09'),
    async ({ signInAs, addToCart, resetAppState, validateNotInCart }) => {
      test.fail();
      await signInAs(users.standard);
      await addToCart([products.backpack, products.bikeLight]);
      await resetAppState();

      await validateNotInCart([products.backpack, products.bikeLight]);
    },
  );

  test(
    'KI-10 the login page should have no accessibility violations (#10)',
    knownIssue('KI-10'),
    async ({ page, validateNoA11yViolations }) => {
      test.fail();
      await page.goto('/');

      await validateNoA11yViolations();
    },
  );
});

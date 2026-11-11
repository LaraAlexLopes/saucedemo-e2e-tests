import { catalog, type SortOption } from '../src/data/products';
import { test } from '../src/fixtures/test';

test.describe('Inventory', () => {
  test.beforeEach(async ({ signInAs }) => {
    await signInAs();
  });

  test('should show the full catalog with names, prices and images @smoke', async ({ validateCatalog }) => {
    await validateCatalog();
  });

  const options: { option: SortOption; label: string }[] = [
    { option: 'az', label: 'name, A to Z' },
    { option: 'za', label: 'name, Z to A' },
    { option: 'lohi', label: 'price, low to high' },
    { option: 'hilo', label: 'price, high to low' },
  ];
  for (const { option, label } of options) {
    test(`should sort products by ${label}`, async ({ sortProductsBy, validateSortedBy }) => {
      await sortProductsBy(option);

      await validateSortedBy(option);
    });
  }

  for (const item of catalog) {
    test(`should open the details of ${item.name}`, async ({ openProduct, validateProductDetails }) => {
      await openProduct(item);

      await validateProductDetails(item);
    });
  }
});

import type { Locator, Page } from '@playwright/test';

import type { Customer } from '../data/customer.factory';
import type { Product, SortOption } from '../data/products';

const priceOf = (text: string) => Number(text.replace('$', ''));

abstract class AppPage {
  constructor(protected readonly page: Page) {}

  get cartBadge(): Locator {
    return this.page.getByTestId('shopping-cart-badge');
  }

  async openCart(): Promise<void> {
    await this.page.getByTestId('shopping-cart-link').click();
  }

  async openMenu(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.page.getByTestId('logout-sidebar-link').click();
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.page.getByTestId('reset-sidebar-link').click();
    await this.page.getByRole('button', { name: 'Close Menu' }).click();
  }
}

export class LoginPage {
  constructor(private readonly page: Page) {}

  get username(): Locator {
    return this.page.getByTestId('username');
  }

  get password(): Locator {
    return this.page.getByTestId('password');
  }

  get submit(): Locator {
    return this.page.getByTestId('login-button');
  }

  get error(): Locator {
    return this.page.getByTestId('error');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    if (username) await this.username.fill(username);
    if (password) await this.password.fill(password);
    await this.submit.click();
  }
}

export class InventoryPage extends AppPage {
  get container(): Locator {
    return this.page.getByTestId('inventory-container');
  }

  get items(): Locator {
    return this.page.getByTestId('inventory-item');
  }

  get sort(): Locator {
    return this.page.getByTestId('product-sort-container');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  async names(): Promise<string[]> {
    return this.page.getByTestId('inventory-item-name').allTextContents();
  }

  async prices(): Promise<number[]> {
    return (await this.page.getByTestId('inventory-item-price').allTextContents()).map(priceOf);
  }

  async imageSources(): Promise<string[]> {
    return this.items.locator('img').evaluateAll(images => images.map(image => (image as HTMLImageElement).src));
  }

  async brokenImages(): Promise<number> {
    return this.items
      .locator('img')
      .evaluateAll(images => images.filter(image => (image as HTMLImageElement).naturalWidth === 0).length);
  }

  addButton(product: Product): Locator {
    return this.page.getByTestId(`add-to-cart-${product.slug}`);
  }

  removeButton(product: Product): Locator {
    return this.page.getByTestId(`remove-${product.slug}`);
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sort.selectOption(option);
  }

  async add(products: Product[]): Promise<void> {
    for (const product of products) await this.addButton(product).click();
  }

  async remove(products: Product[]): Promise<void> {
    for (const product of products) await this.removeButton(product).click();
  }

  async openProduct(product: Product): Promise<void> {
    await this.page.getByTestId(`item-${product.id}-title-link`).click();
    await this.page.waitForURL(`**/inventory-item.html?id=${product.id}`);
  }
}

export class ProductPage extends AppPage {
  get name(): Locator {
    return this.page.getByTestId('inventory-item-name');
  }

  get description(): Locator {
    return this.page.getByTestId('inventory-item-desc');
  }

  get price(): Locator {
    return this.page.getByTestId('inventory-item-price');
  }

  get addButton(): Locator {
    return this.page.getByTestId('add-to-cart');
  }

  get removeButton(): Locator {
    return this.page.getByTestId('remove');
  }

  get backButton(): Locator {
    return this.page.getByTestId('back-to-products');
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}

export class CartPage extends AppPage {
  get items(): Locator {
    return this.page.getByTestId('inventory-item');
  }

  async open(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  async names(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allTextContents();
  }

  async prices(): Promise<number[]> {
    return (await this.items.getByTestId('inventory-item-price').allTextContents()).map(priceOf);
  }

  async remove(product: Product): Promise<void> {
    await this.page.getByTestId(`remove-${product.slug}`).click();
  }

  async checkout(): Promise<void> {
    await this.page.getByTestId('checkout').click();
  }

  async continueShopping(): Promise<void> {
    await this.page.getByTestId('continue-shopping').click();
  }
}

export class CheckoutInfoPage extends AppPage {
  get firstName(): Locator {
    return this.page.getByTestId('firstName');
  }

  get lastName(): Locator {
    return this.page.getByTestId('lastName');
  }

  get postalCode(): Locator {
    return this.page.getByTestId('postalCode');
  }

  get error(): Locator {
    return this.page.getByTestId('error');
  }

  async fill(customer: Partial<Customer>): Promise<void> {
    if (customer.firstName) await this.firstName.fill(customer.firstName);
    if (customer.lastName) await this.lastName.fill(customer.lastName);
    if (customer.postalCode) await this.postalCode.fill(customer.postalCode);
  }

  async continue(): Promise<void> {
    await this.page.getByTestId('continue').click();
  }

  async cancel(): Promise<void> {
    await this.page.getByTestId('cancel').click();
  }
}

export class CheckoutOverviewPage extends AppPage {
  get items(): Locator {
    return this.page.getByTestId('inventory-item');
  }

  get itemTotal(): Locator {
    return this.page.getByTestId('subtotal-label');
  }

  get tax(): Locator {
    return this.page.getByTestId('tax-label');
  }

  get total(): Locator {
    return this.page.getByTestId('total-label');
  }

  async names(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allTextContents();
  }

  async finish(): Promise<void> {
    await this.page.getByTestId('finish').click();
  }

  async cancel(): Promise<void> {
    await this.page.getByTestId('cancel').click();
  }
}

export class CheckoutCompletePage extends AppPage {
  get header(): Locator {
    return this.page.getByTestId('complete-header');
  }

  async backToProducts(): Promise<void> {
    await this.page.getByTestId('back-to-products').click();
  }
}

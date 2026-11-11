import AxeBuilder from '@axe-core/playwright';
import { expect, type BrowserContext, type Page } from '@playwright/test';

import type { Customer } from '../data/customer.factory';
import { catalog, orderSummary, sortCatalog, type Product, type SortOption } from '../data/products';
import { password, users, type User } from '../data/users';
import {
  CartPage,
  CheckoutCompletePage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  InventoryPage,
  LoginPage,
  ProductPage,
} from '../pages/pages';

const BLOCKING_IMPACTS = ['serious', 'critical'];

export const createApp = (page: Page, context: BrowserContext, baseUrl: string) => {
  const login = new LoginPage(page);
  const inventory = new InventoryPage(page);
  const productPage = new ProductPage(page);
  const cart = new CartPage(page);
  const checkoutInfo = new CheckoutInfoPage(page);
  const overview = new CheckoutOverviewPage(page);
  const complete = new CheckoutCompletePage(page);

  const steps = {
    loginWithForm: async (username: string, userPassword: string = password()) => {
      await login.open();
      await login.login(username, userPassword);
    },

    signInAs: async (user: User = users.standard) => {
      await context.addCookies([{ name: 'session-username', value: user, url: baseUrl }]);
      await inventory.open();
      await expect(inventory.container).toBeVisible();
    },

    seedCart: async (items: Product[]) => {
      await page.evaluate(
        ids => localStorage.setItem('cart-contents', JSON.stringify(ids)),
        items.map(item => item.id),
      );
      await page.reload();
    },

    sortProductsBy: (option: SortOption) => inventory.sortBy(option),
    addToCart: (items: Product[]) => inventory.add(items),
    removeFromInventory: (items: Product[]) => inventory.remove(items),
    openProduct: (item: Product) => inventory.openProduct(item),
    openCart: () => inventory.openCart(),
    removeFromCart: (item: Product) => cart.remove(item),
    logout: () => inventory.logout(),
    resetAppState: () => inventory.resetAppState(),
    reloadPage: () => page.reload(),

    startCheckout: async () => {
      await cart.open();
      await cart.checkout();
    },

    fillCustomer: async (customer: Partial<Customer>) => {
      await checkoutInfo.fill(customer);
      await checkoutInfo.continue();
    },

    typeCustomer: (customer: Customer) => checkoutInfo.fill(customer),

    cancelCheckout: () => checkoutInfo.cancel(),
    cancelOrder: () => overview.cancel(),
    finishOrder: () => overview.finish(),
  };

  const validations = {
    validateLoggedIn: async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventory.container).toBeVisible();
    },

    validateLoginError: async (message: string) => {
      await expect(login.error).toHaveText(`Epic sadface: ${message}`);
      await expect(inventory.container).toBeHidden();
    },

    validateLoginRequiredFor: async (path: string) => {
      await page.goto(path);
      await expect(login.submit).toBeVisible();
      await expect(login.error).toHaveText(
        `Epic sadface: You can only access '${path.split('?')[0]}' when you are logged in.`,
      );
    },

    validateCatalog: async () => {
      await expect(inventory.items).toHaveCount(catalog.length);
      expect(await inventory.names()).toEqual(catalog.map(item => item.name));
      expect(await inventory.prices()).toEqual(catalog.map(item => item.price));
      expect(new Set(await inventory.imageSources()).size, 'each product has its own image').toBe(catalog.length);
      expect(await inventory.brokenImages(), 'images that failed to load').toBe(0);
    },

    validateSortedBy: async (option: SortOption) => {
      const expected = sortCatalog(option);
      await expect(inventory.sort).toHaveValue(option);
      if (option === 'az' || option === 'za') expect(await inventory.names()).toEqual(expected.map(item => item.name));
      else expect(await inventory.prices()).toEqual(expected.map(item => item.price));
    },

    validateProductDetails: async (item: Product) => {
      await expect(page).toHaveURL(new RegExp(`inventory-item\\.html\\?id=${item.id}$`));
      await expect(productPage.backButton).toBeVisible();
      await expect(productPage.name).toHaveText(item.name);
      await expect(productPage.price).toHaveText(`$${item.price}`);
      await expect(productPage.description).not.toBeEmpty();
    },

    validateCartBadge: async (count: number) => {
      if (count === 0) await expect(inventory.cartBadge).toBeHidden();
      else await expect(inventory.cartBadge).toHaveText(String(count));
    },

    validateInCart: async (items: Product[]) => {
      for (const item of items) await expect(inventory.removeButton(item)).toBeVisible();
    },

    validateNotInCart: async (items: Product[]) => {
      for (const item of items) await expect(inventory.addButton(item)).toBeVisible();
    },

    validateCartContains: async (items: Product[]) => {
      await cart.open();
      await expect(cart.items).toHaveCount(items.length);
      expect((await cart.names()).sort()).toEqual(items.map(item => item.name).sort());
      expect((await cart.prices()).sort()).toEqual(items.map(item => item.price).sort());
    },

    validateCustomerForm: async (customer: Customer) => {
      await expect(checkoutInfo.firstName).toHaveValue(customer.firstName);
      await expect(checkoutInfo.lastName).toHaveValue(customer.lastName);
      await expect(checkoutInfo.postalCode).toHaveValue(customer.postalCode);
    },

    validateLoginFasterThan: async (user: User, maxMs: number) => {
      await login.open();
      const started = Date.now();
      await login.login(user, password());
      await expect(inventory.container).toBeVisible({ timeout: 30_000 });
      expect(Date.now() - started, `login time of ${user} in ms`).toBeLessThan(maxMs);
    },

    validateCheckoutError: async (message: string) => {
      await expect(checkoutInfo.error).toHaveText(`Error: ${message}`);
      await expect(page).toHaveURL(/checkout-step-one\.html$/);
    },

    validateOrderSummary: async (items: Product[]) => {
      const summary = orderSummary(items);
      await expect(page).toHaveURL(/checkout-step-two\.html$/);
      expect((await overview.names()).sort()).toEqual(items.map(item => item.name).sort());
      await expect(overview.itemTotal).toHaveText(`Item total: ${summary.itemTotal}`);
      await expect(overview.tax).toHaveText(`Tax: ${summary.tax}`);
      await expect(overview.total).toHaveText(`Total: ${summary.total}`);
    },

    validateOrderComplete: async () => {
      await expect(page).toHaveURL(/checkout-complete\.html$/);
      await expect(complete.header).toHaveText('Thank you for your order!');
      await expect(complete.cartBadge).toBeHidden();
    },

    validateOnPage: async (path: RegExp) => {
      await expect(page).toHaveURL(path);
    },

    validateNoBlockingA11yViolations: async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(violation => BLOCKING_IMPACTS.includes(violation.impact ?? ''));
      expect(blocking.map(violation => `${violation.id}: ${violation.help}`)).toEqual([]);
    },

    validateNoA11yViolations: async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(violation => `${violation.id} (${violation.impact}): ${violation.help}`)).toEqual([]);
    },
  };

  return { ...steps, ...validations, pages: { login, inventory, productPage, cart, checkoutInfo, overview, complete } };
};

export type App = ReturnType<typeof createApp>;

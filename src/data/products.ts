export interface Product {
  id: number;
  slug: string;
  name: string;
  price: number;
}

export const catalog: Product[] = [
  { id: 4, slug: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 },
  { id: 0, slug: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light', price: 9.99 },
  { id: 1, slug: 'sauce-labs-bolt-t-shirt', name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  { id: 5, slug: 'sauce-labs-fleece-jacket', name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  { id: 2, slug: 'sauce-labs-onesie', name: 'Sauce Labs Onesie', price: 7.99 },
  { id: 3, slug: 'test.allthethings()-t-shirt-(red)', name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
];

const byName = (name: string): Product => {
  const found = catalog.find(item => item.name === name);
  if (!found) throw new Error(`Unknown product "${name}"`);
  return found;
};

export const products = {
  backpack: byName('Sauce Labs Backpack'),
  bikeLight: byName('Sauce Labs Bike Light'),
  boltShirt: byName('Sauce Labs Bolt T-Shirt'),
  fleeceJacket: byName('Sauce Labs Fleece Jacket'),
  onesie: byName('Sauce Labs Onesie'),
  redShirt: byName('Test.allTheThings() T-Shirt (Red)'),
};

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export const sortCatalog = (option: SortOption): Product[] => {
  const compareNames = (a: Product, b: Product) => a.name.localeCompare(b.name);
  const sorted = [...catalog];
  if (option === 'az') return sorted.sort(compareNames);
  if (option === 'za') return sorted.sort((a, b) => compareNames(b, a));
  if (option === 'lohi') return sorted.sort((a, b) => a.price - b.price);
  return sorted.sort((a, b) => b.price - a.price);
};

const cents = (value: number) => Math.round(value * 100);
const money = (valueInCents: number) => `$${(valueInCents / 100).toFixed(2)}`;

export const TAX_RATE = 0.08;

export const orderSummary = (items: Product[]) => {
  const itemTotal = items.reduce((total, item) => total + cents(item.price), 0);
  const tax = Math.round(itemTotal * TAX_RATE);
  return { itemTotal: money(itemTotal), tax: money(tax), total: money(itemTotal + tax) };
};

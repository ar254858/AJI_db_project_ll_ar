import Category from './models/Category.js';
import OrderStatus from './models/OrderStatus.js';

const CATEGORIES = ['Elektronika', 'Sport', 'Dom'];
const ORDER_STATUSES = ['NIEZATWIERDZONE', 'ZATWIERDZONE', 'ANULOWANE', 'ZREALIZOWANE'] as const;

export async function seed(): Promise<void> {
  for (const name of CATEGORIES) {
    await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }
  for (const name of ORDER_STATUSES) {
    await OrderStatus.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }
  console.log('Poprawnie wczytano dane seedowe');
}
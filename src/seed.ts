import 'dotenv/config';
import mongoose from 'mongoose';
import Category from './models/Category.js';
import OrderStatus, { OrderStatusName } from './models/OrderStatus.js';

const CATEGORIES: string[] = ['Elektronika', 'Książki', 'Dom i Ogród', 'Odzież', 'Sport'];
const STATUSES: OrderStatusName[] = ['NIEZATWIERDZONE', 'ZATWIERDZONE', 'ANULOWANE', 'ZREALIZOWANE'];

export async function seedDatabase(): Promise<void> {
  for (const name of CATEGORIES) {
    await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }

  for (const name of STATUSES) {
    await OrderStatus.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }
}

if (process.argv[1] && (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'))) {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Brak zmiennej MONGO_URI');
  }
  await mongoose.connect(mongoUri);
  await seedDatabase();
  await mongoose.disconnect();
}
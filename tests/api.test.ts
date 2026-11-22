import 'dotenv/config';
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { seedDatabase } from '../src/seed.js';
import Category from '../src/models/Category.js';
import OrderStatus from '../src/models/OrderStatus.js';
import Product from '../src/models/Product.js';
import Order from '../src/models/Order.js';

let categoryId: string;
let statusCancelledId: string;
let statusConfirmedId: string;

beforeAll(async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Brak zmiennej środowiskowej MONGO_URI');
  }

  await mongoose.connect(mongoUri);
  await seedDatabase();

  const category = await Category.findOne();
  if (!category) {
    throw new Error('Brak kategorii w bazie po wykonaniu seed');
  }
  categoryId = category._id.toString();

  const cancelled = await OrderStatus.findOne({ name: 'ANULOWANE' });
  const confirmed = await OrderStatus.findOne({ name: 'ZATWIERDZONE' });
  if (!cancelled || !confirmed) {
    throw new Error('Brak wymaganych stanów zamówienia w bazie');
  }
  statusCancelledId = cancelled._id.toString();
  statusConfirmedId = confirmed._id.toString();
});

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('API Sklepu Internetowego - Testy Integracyjne', () => {
  it('1. Powinno poprawnie dodać nowy produkt (201 Created)', async () => {
    const res = await request(app)
      .post('/products')
      .send({
        name: 'Klawiatura mechaniczna',
        description: '<p>Przełączniki czerwone</p>',
        unitPrice: 299.99,
        unitWeight: 0.85,
        category: categoryId
      });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Klawiatura mechaniczna');
    expect(res.body.unitPrice).toBe(299.99);
    expect(res.body.category._id).toBe(categoryId);
  });

  it('2. Powinno odrzucić próbę dodania produktu z niepoprawnymi danymi (422)', async () => {
    const res = await request(app)
      .post('/products')
      .send({
        name: '',
        description: 'Opis',
        unitPrice: -50,
        unitWeight: 0,
        category: categoryId
      });

    expect(res.status).toBe(422);
    expect(res.body).toHaveProperty('title');
    expect(res.body).toHaveProperty('detail');
  });

  it('3. Powinno poprawnie utworzyć zamówienie z co najmniej dwoma różnymi produktami (201 Created)', async () => {
    const prod1 = await Product.create({
      name: 'Myszka',
      description: 'Bezprzewodowa',
      unitPrice: 120,
      unitWeight: 0.1,
      category: new mongoose.Types.ObjectId(categoryId)
    });
    const prod2 = await Product.create({
      name: 'Podkładka',
      description: 'XL',
      unitPrice: 50,
      unitWeight: 0.3,
      category: new mongoose.Types.ObjectId(categoryId)
    });

    const res = await request(app)
      .post('/orders')
      .send({
        username: 'jan_kowalski',
        email: 'jan@example.com',
        phone: '+48 123 456 789',
        items: [
          { product: prod1._id.toString(), quantity: 2 },
          { product: prod2._id.toString(), quantity: 1 }
        ]
      });

    expect(res.status).toBe(201);
    expect(res.body.status.name).toBe('NIEZATWIERDZONE');
    expect(res.body.items).toHaveLength(2);
    expect(res.body.items[0].unitPrice).toBe(120);
  });

  it('4. Powinno odrzucić próbę utworzenia zamówienia z nieistniejącym produktem (422)', async () => {
    const fakeProductId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/orders')
      .send({
        username: 'anna_nowak',
        email: 'anna@example.com',
        phone: '987654321',
        items: [{ product: fakeProductId, quantity: 1 }]
      });

    expect(res.status).toBe(422);
    expect(res.body.status).toBe(422);
  });

  it('5. Powinno odrzucić niedozwoloną zmianę stanu zamówienia (409 Conflict)', async () => {
    const prod = await Product.create({
      name: 'Monitor',
      description: '27 cali',
      unitPrice: 1000,
      unitWeight: 4.5,
      category: new mongoose.Types.ObjectId(categoryId)
    });

    const orderRes = await request(app)
      .post('/orders')
      .send({
        username: 'marek',
        email: 'marek@example.com',
        phone: '555666777',
        items: [{ product: prod._id.toString(), quantity: 1 }]
      });

    const orderId = orderRes.body._id;

    // Anulujemy zamówienie (NIEZATWIERDZONE -> ANULOWANE jest dozwolone)
    const cancelRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .send({ status: statusCancelledId });
    expect(cancelRes.status).toBe(200);

    // Próba zatwierdzenia anulowanego zamówienia (ANULOWANE -> ZATWIERDZONE jest zabronione)
    const invalidRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .send({ status: statusConfirmedId });

    expect(invalidRes.status).toBe(409);
  });

  it('6. Zmiana ceny produktu nie powinna wpływać na wartość istniejącego zamówienia', async () => {
    const prod = await Product.create({
      name: 'Słuchawki',
      description: 'ANC',
      unitPrice: 400,
      unitWeight: 0.25,
      category: new mongoose.Types.ObjectId(categoryId)
    });

    // Składamy zamówienie przy cenie 400
    const orderRes = await request(app)
      .post('/orders')
      .send({
        username: 'kasia',
        email: 'kasia@example.com',
        phone: '111222333',
        items: [{ product: prod._id.toString(), quantity: 2 }]
      });
    const orderId = orderRes.body._id;

    // Aktualizujemy cenę produktu w sklepie na 650
    const patchRes = await request(app)
      .patch(`/products/${prod._id}`)
      .send({ unitPrice: 650 });
    expect(patchRes.status).toBe(200);

    // Pobieramy wcześniej złożone zamówienie i sprawdzamy, czy cena została 400
    const getOrderRes = await request(app).get(`/orders/${orderId}`);
    expect(getOrderRes.status).toBe(200);
    expect(getOrderRes.body.items[0].unitPrice).toBe(400);
  });
});
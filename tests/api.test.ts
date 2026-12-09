import 'dotenv/config';
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { seed } from '../src/seed.js';
import Category from '../src/models/Category.js';
import OrderStatus from '../src/models/OrderStatus.js';
import Product from '../src/models/Product.js';
import Order from '../src/models/Order.js';

let categoryId: string;
let statusCancelledId: string;
let statusConfirmedId: string;
let statusCompletedId: string;

beforeAll(async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Brak MONGO_URI w .env');
  }

  await mongoose.connect(mongoUri);
  await seed();

  const category = await Category.findOne();
  if (!category) {
    throw new Error('Brak kategorii w bazie po wykonaniu seedDatabase');
  }
  categoryId = category._id.toString();

  const cancelled = await OrderStatus.findOne({ name: 'ANULOWANE' });
  const confirmed = await OrderStatus.findOne({ name: 'ZATWIERDZONE' });
  const completed = await OrderStatus.findOne({ name: 'ZREALIZOWANE' });

  if (!cancelled || !confirmed || !completed) {
    throw new Error('Brak wymaganych stanow zamowienia w bazie');
  }

  statusCancelledId = cancelled._id.toString();
  statusConfirmedId = confirmed._id.toString();
  statusCompletedId = completed._id.toString();
});

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});
});

afterAll(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});
  await mongoose.disconnect();
});

describe("Testy", () => {
  it('1. 201 Created', async () => {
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
    expect(res.body).toHaveProperty('_id');
    expect(res.body.name).toBe('Klawiatura mechaniczna');
    expect(res.body.description).toBe('<p>Przełączniki czerwone</p>');
    expect(res.body.unitPrice).toBe(299.99);
    expect(res.body.unitWeight).toBe(0.85);
    expect(res.body.category._id).toBe(categoryId);
  });

  it('2. Zle dane (422)', async () => {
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
    expect(res.body).toMatchObject({
      type: 'about:blank',
      status: 422
    });
    expect(res.body).toHaveProperty('title');
    expect(res.body).toHaveProperty('detail');
    expect(res.body).toHaveProperty('field');

    const productsCount = await Product.countDocuments();
    expect(productsCount).toBe(0);
  });

  it('3. Wiele produktow (201 Created)', async () => {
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
        username: 'michal',
        email: 'michal@example.com',
        phone: '+48 123 456 789',
        items: [
          { product: prod1._id.toString(), quantity: 2 },
          { product: prod2._id.toString(), quantity: 1 }
        ]
      });

    expect(res.status).toBe(201);
    expect(res.body.username).toBe('michal');
    expect(res.body.status.name).toBe('NIEZATWIERDZONE');
    expect(res.body.confirmedAt).toBeNull();
    expect(res.body.items).toHaveLength(2);

    const item1 = res.body.items.find((i: any) => i.product._id === prod1._id.toString());
    const item2 = res.body.items.find((i: any) => i.product._id === prod2._id.toString());

    expect(item1).toBeDefined();
    expect(item1.quantity).toBe(2);
    expect(item1.unitPrice).toBe(120);

    expect(item2).toBeDefined();
    expect(item2.quantity).toBe(1);
    expect(item2.unitPrice).toBe(50);
  });

  it('4. Nieistniejacy produkt (422)', async () => {
    const existingProd = await Product.create({
      name: 'Kabel USB-C',
      description: '2m',
      unitPrice: 30,
      unitWeight: 0.05,
      category: new mongoose.Types.ObjectId(categoryId)
    });
    const fakeProductId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/orders')
      .send({
        username: 'michal',
        email: 'michal@example.com',
        phone: '987654321',
        items: [
          { product: existingProd._id.toString(), quantity: 1 },
          { product: fakeProductId, quantity: 1 }
        ]
      });

    expect(res.status).toBe(422);
    expect(res.body).toMatchObject({
      type: 'about:blank',
      status: 422,
      field: 'items'
    });
    expect(res.body).toHaveProperty('detail');

    const ordersCount = await Order.countDocuments();
    expect(ordersCount).toBe(0);
  });

  it('5. Niedozwolona zmiana stanu zamowienia (409 Conflict)', async () => {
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

    // NIEZATWIERDZONE -> ZREALIZOWANE, niedozwolone
    const jumpRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .send({ status: statusCompletedId });
    expect(jumpRes.status).toBe(409);

    const cancelRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .send({ status: statusCancelledId });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status.name).toBe('ANULOWANE');

    const invalidRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .send({ status: statusConfirmedId });

    expect(invalidRes.status).toBe(409);
    expect(invalidRes.body).toMatchObject({
      type: 'about:blank',
      status: 409,
      field: 'status'
    });
  });

  it('6. Zmiana ceny produktu nie powinna zmienic ceny historycznej w zamowieniu', async () => {
    const prod = await Product.create({
      name: 'Słuchawki',
      description: 'ANC',
      unitPrice: 400,
      unitWeight: 0.25,
      category: new mongoose.Types.ObjectId(categoryId)
    });

    const orderRes = await request(app)
      .post('/orders')
      .send({
        username: 'kasia',
        email: 'kasia@example.com',
        phone: '111222333',
        items: [{ product: prod._id.toString(), quantity: 2 }]
      });
    const orderId = orderRes.body._id;

    const patchRes = await request(app)
      .patch(`/products/${prod._id}`)
      .send({ unitPrice: 650 });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.unitPrice).toBe(650);

    const getOrderRes = await request(app).get(`/orders/${orderId}`);
    expect(getOrderRes.status).toBe(200);
    expect(getOrderRes.body.items[0].unitPrice).toBe(400);
    expect(getOrderRes.body.items[0].product.unitPrice).toBe(650);
  });
});
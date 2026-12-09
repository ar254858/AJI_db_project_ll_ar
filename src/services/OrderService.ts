import mongoose from 'mongoose';
import { StatusCodes } from 'http-status-codes';
import { orderRepository } from '../repositories/OrderRepo.js';
import { productRepository } from '../repositories/ProductRepo.js';
import { orderStatusRepository } from '../repositories/OrderStatusRepo.js';
import { AppError } from '../exceptions/AppError.js';

interface OrderQuery {
  username?: string;
  status?: string;
}

interface CreateOrderItem {
  product: string;
  quantity: number;
}

interface CreateOrderPayload {
  username: string;
  email: string;
  phone: string;
  items: CreateOrderItem[];
}

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  NIEZATWIERDZONE: ['ZATWIERDZONE', 'ANULOWANE'],
  ZATWIERDZONE: ['ZREALIZOWANE', 'ANULOWANE'],
  ANULOWANE: [],
  ZREALIZOWANE: []
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/;

export const orderService = {
  async getOrders(query: OrderQuery = {}) {
    const filter: Record<string, unknown> = {};

    if (query.username) {
      filter.username = query.username;
    }
    if (query.status) {
      if (!mongoose.Types.ObjectId.isValid(query.status)) {
        throw new AppError(StatusCodes.BAD_REQUEST, 'Nieprawidłowy identyfikator stanu zamówienia.', 'status');
      }
      filter.status = query.status;
    }

    return orderRepository.findAll(filter);
  },

  async getOrderById(id: string) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError(StatusCodes.NOT_FOUND, `Zamówienie o id: ${id} nie istnieje.`);
    }
    return order;
  },

  async createOrder(payload: CreateOrderPayload) {
    const { username, email, phone, items } = payload;

    if (!username || typeof username !== 'string' || username.trim() === '') {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nazwa użytkownika jest wymagana.', 'username');
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Podaj poprawny adres e-mail.', 'email');
    }
    if (!phone || typeof phone !== 'string' || !PHONE_REGEX.test(phone.trim())) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Podaj poprawny numer telefonu.', 'phone');
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Zamówienie musi zawierać co najmniej jeden produkt.', 'items');
    }

    const quantityMap = new Map<string, number>();
    for (const item of items) {
      if (!item.product || !mongoose.Types.ObjectId.isValid(item.product)) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nieprawidłowy identyfikator produktu w koszyku.', 'items');
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Liczba sztuk produktu musi być dodatnią liczbą całkowitą.', 'items');
      }
      const prevQty = quantityMap.get(item.product) || 0;
      quantityMap.set(item.product, prevQty + item.quantity);
    }

    const productIds = Array.from(quantityMap.keys());
    const dbProducts = await productRepository.findByIds(productIds);

    if (dbProducts.length !== productIds.length) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Jeden lub więcej wybranych produktów nie istnieje w bazie.', 'items');
    }

    const orderItems = dbProducts.map((product) => ({
      product: product._id,
      quantity: quantityMap.get(product._id.toString())!,
      unitPrice: product.unitPrice
    }));

    const initialStatus = await orderStatusRepository.findByName('NIEZATWIERDZONE');
    if (!initialStatus) {
      throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, 'Brak zainicjalizowanych stanów zamówienia w bazie danych.');
    }

    return orderRepository.create({
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim(),
      status: initialStatus._id,
      confirmedAt: null,
      items: orderItems
    });
  },

  async changeOrderStatus(orderId: string, newStatusId: string) {
    if (!newStatusId || !mongoose.Types.ObjectId.isValid(newStatusId)) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nieprawidłowy identyfikator nowego stanu.', 'status');
    }

    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError(StatusCodes.NOT_FOUND, `Zamówienie o ID ${orderId} nie istnieje.`);
    }

    const targetStatus = await orderStatusRepository.findById(newStatusId);
    if (!targetStatus) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Docelowy stan zamówienia nie istnieje w bazie.', 'status');
    }

    const currentStatusName = (order.status as unknown as { name: string }).name;
    const targetStatusName = targetStatus.name;

    const allowedNext = ALLOWED_TRANSITIONS[currentStatusName] || [];
    if (!allowedNext.includes(targetStatusName)) {
      throw new AppError(
        StatusCodes.CONFLICT,
        `Niedozwolona zmiana stanu zamówienia z '${currentStatusName}' na '${targetStatusName}'.`,
        'status'
      );
    }

    const confirmedAt = targetStatusName === 'ZATWIERDZONE' ? new Date() : undefined;

    return orderRepository.updateStatus(orderId, targetStatus._id, confirmedAt);
  }
};

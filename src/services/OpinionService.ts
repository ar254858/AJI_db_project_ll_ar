import mongoose from 'mongoose';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../exceptions/AppError.js';
import Order from '../models/Order.js';
import Opinion from '../models/Opinion.js';

const ALLOWED_STATUSES = ['ZREALIZOWANE', 'ANULOWANE'];

export const opinionService = {
  async addOpinion(orderId: string, body: unknown) {
    if (!mongoose.isValidObjectId(orderId)) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Podano niepoprawne id');
    }

    const order = await Order.findById(orderId).populate('status');
    if (!order) throw new AppError(StatusCodes.NOT_FOUND, 'Zamowienie o podanym ID nie istnieje');

    const statusName = order.status && typeof order.status === 'object' && 'name' in order.status ? String((order.status as { name: string }).name) : '';
    if (!ALLOWED_STATUSES.includes(statusName)) throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nie mozna dodac opini, zamowienie musi miec status ZREALIZOWANE lub ANULOWANE.',);

    const existingOpinion = await Opinion.findOne({ order: orderId });
    if (existingOpinion) throw new AppError(StatusCodes.CONFLICT, 'Do tego zamówienia została już dodana opinia.');
    if (typeof body !== 'object' || body === null) throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Niepoprawny format danych.');

    const { rating, content } = body as Record<string, unknown>;

    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Ocena musi być liczbą całkowitą z zakresu od 1 do 5.');
    }

    if (typeof content !== 'string' || content.trim() === '') {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Treść opinii nie może być pusta.');
    }

    return await Opinion.create({
      order: order._id,
      rating,
      content: content.trim()
    });
  },

  async getOpinionByOrderId(orderId: string) {
    if (!mongoose.isValidObjectId(orderId)) {
      throw new AppError(StatusCodes.BAD_REQUEST, 'Nieprawidłowy identyfikator zamówienia.');
    }

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError(StatusCodes.NOT_FOUND, 'Zamówienie o podanym ID nie istnieje.');
    }

    const opinion = await Opinion.findOne({ order: orderId });
    if (!opinion) {
      throw new AppError(StatusCodes.NOT_FOUND, 'To zamówienie nie posiada jeszcze opinii.');
    }

    return opinion;
  }
};
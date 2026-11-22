import { Types } from 'mongoose';
import Order, { IOrder } from '../models/Order.js';

interface OrderUpdateFields {
  status: Types.ObjectId;
  confirmedAt?: Date;
}

export const orderRepository = {
  async findAll(filter: Record<string, unknown> = {}) {
    return Order.find(filter)
      .populate('status')
      .populate('items.product');
  },

  async findById(id: string) {
    return Order.findById(id)
      .populate('status')
      .populate('items.product');
  },

  async create(orderData: Partial<IOrder>) {
    const created = await Order.create(orderData);
    return Order.findById(created._id)
      .populate('status')
      .populate('items.product');
  },

  async updateStatus(id: string, statusId: Types.ObjectId, confirmedAt?: Date) {
    const updateFields: OrderUpdateFields = { status: statusId };
    if (confirmedAt !== undefined) {
      updateFields.confirmedAt = confirmedAt;
    }

    return Order.findByIdAndUpdate(id, updateFields, { new: true })
      .populate('status')
      .populate('items.product');
  }
};
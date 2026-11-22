import OrderStatus, { OrderStatusName } from '../models/OrderStatus.js';

export const orderStatusRepository = {
  async findAll() {
    return OrderStatus.find();
  },

  async findById(id: string) {
    return OrderStatus.findById(id);
  },

  async findByName(name: OrderStatusName) {
    return OrderStatus.findOne({ name });
  }
};
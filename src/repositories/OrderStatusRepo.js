import OrderStatus from '../models/OrderStatus.js';

export const orderStatusRepository = {
  async findAll() {
    return OrderStatus.find();
  },

  async findById(id) {
    return OrderStatus.findById(id);
  },

  async findByName(name) {
    return OrderStatus.findOne({ name });
  }
};
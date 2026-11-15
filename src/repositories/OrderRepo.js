import Order from '../models/Order.js';

export const orderRepository = {
  async findAll(filter = {}) {
    return Order.find(filter)
      .populate('status')
      .populate('items.product');
  },

  async findById(id) {
    return Order.findById(id)
      .populate('status')
      .populate('items.product');
  },

  async create(orderData) {
    const created = await Order.create(orderData);
    return Order.findById(created._id)
      .populate('status')
      .populate('items.product');
  },

  async updateStatus(id, statusId, confirmedAt) {
    const updateFields = { status: statusId };
    if (confirmedAt !== undefined) {
      updateFields.confirmedAt = confirmedAt;
    }

    return Order.findByIdAndUpdate(id, updateFields, { new: true })
      .populate('status')
      .populate('items.product');
  }
};
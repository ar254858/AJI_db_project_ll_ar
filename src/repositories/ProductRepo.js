import Product from '../models/Product.js';

export const productRepository = {
  async findAll() {
    return Product.find().populate('category');
  },

  async findById(id) {
    return Product.findById(id).populate('category');
  },

  async findByIds(ids) {
    return Product.find({ _id: { $in: ids } });
  },

  async create(productData) {
    const created = await Product.create(productData);
    return created.populate('category');
  },

  async updateById(id, updateData) {
    return Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('category');
  }
};
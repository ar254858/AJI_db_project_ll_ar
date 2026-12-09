import { Types } from 'mongoose';
import Product, { ProductI } from '../models/Product.js';

type UpdateProductInput = Partial<ProductI>; //partial zeby dalo sie przekazywac tylko jedna wartosc do update

export const productRepository = {
  async findAll() {
    return Product.find().populate('category');
  },

  async findById(id: string) {
    return Product.findById(id).populate('category');
  },

  async findByIds(ids: string[]) {
    return Product.find({ _id: { $in: ids } });
  },

  async create(productData: ProductI) {
    const created = await Product.create(productData);
    return created.populate('category');
  },

  async updateById(id: string, updateData: UpdateProductInput) {
    return Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('category');
  }
};
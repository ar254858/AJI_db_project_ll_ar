import { Types } from 'mongoose';
import Product, { IProduct } from '../models/Product.js';

type CreateProductInput = Omit<IProduct, 'category'> & {
  category: Types.ObjectId | string;
};

type UpdateProductInput = Partial<CreateProductInput>;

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

  async create(productData: CreateProductInput) {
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
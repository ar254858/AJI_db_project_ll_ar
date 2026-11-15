import Category from '../models/Category.js';

export const categoryRepository = {
  async findAll() {
    return Category.find();
  },

  async findById(id) {
    return Category.findById(id);
  }
};
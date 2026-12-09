import { categoryRepository } from '../repositories/CategoryRepo.js';

export const categoryService = {
  async getAllCategories() {
    return categoryRepository.findAll();
  }
};
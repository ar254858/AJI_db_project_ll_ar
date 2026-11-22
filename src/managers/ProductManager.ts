import mongoose from 'mongoose';
import { StatusCodes } from 'http-status-codes';
import { productRepository } from '../repositories/ProductRepo.js';
import { categoryRepository } from '../repositories/CategoryRepo.js';
import { AppError } from '../exceptions/AppError.js';

interface CreateProductPayload {
  name: string;
  description: string;
  unitPrice: number;
  unitWeight: number;
  category: string;
}

interface UpdateProductPayload {
  _id?: unknown;
  id?: unknown;
  name?: string;
  description?: string;
  unitPrice?: number;
  unitWeight?: number;
  category?: string;
}

export const productService = {
  async getAllProducts() {
    return productRepository.findAll();
  },

  async getProductById(id: string) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError(StatusCodes.NOT_FOUND, `Produkt o ID ${id} nie istnieje.`);
    }
    return product;
  },

  async createProduct(payload: CreateProductPayload) {
    const { name, description, unitPrice, unitWeight, category } = payload;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nazwa produktu nie może być pusta.', 'name');
    }
    if (!description || typeof description !== 'string' || description.trim() === '') {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Opis produktu nie może być pusty.', 'description');
    }
    if (typeof unitPrice !== 'number' || Number.isNaN(unitPrice) || unitPrice <= 0) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Cena produktu musi być większa od zera.', 'unitPrice');
    }
    if (typeof unitWeight !== 'number' || Number.isNaN(unitWeight) || unitWeight <= 0) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Waga produktu musi być większa od zera.', 'unitWeight');
    }
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nieprawidłowy identyfikator kategorii.', 'category');
    }

    const existingCategory = await categoryRepository.findById(category);
    if (!existingCategory) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Podana kategoria nie istnieje w bazie danych.', 'category');
    }

    return productRepository.create({
      name: name.trim(),
      description: description.trim(),
      unitPrice,
      unitWeight,
      category
    });
  },

  async updateProduct(id: string, payload: UpdateProductPayload) {
    const { _id, id: bodyId, ...updateData } = payload;

    if ('name' in updateData && (typeof updateData.name !== 'string' || updateData.name.trim() === '')) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nazwa produktu nie może być pusta.', 'name');
    }
    if ('description' in updateData && (typeof updateData.description !== 'string' || updateData.description.trim() === '')) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Opis produktu nie może być pusty.', 'description');
    }
    if ('unitPrice' in updateData && (typeof updateData.unitPrice !== 'number' || Number.isNaN(updateData.unitPrice) || updateData.unitPrice <= 0)) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Cena produktu musi być większa od zera.', 'unitPrice');
    }
    if ('unitWeight' in updateData && (typeof updateData.unitWeight !== 'number' || Number.isNaN(updateData.unitWeight) || updateData.unitWeight <= 0)) {
      throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Waga produktu musi być większa od zera.', 'unitWeight');
    }
    if ('category' in updateData) {
      if (!updateData.category || !mongoose.Types.ObjectId.isValid(updateData.category)) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Nieprawidłowy identyfikator kategorii.', 'category');
      }
      const existingCategory = await categoryRepository.findById(updateData.category);
      if (!existingCategory) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Podana kategoria nie istnieje w bazie danych.', 'category');
      }
    }

    const updated = await productRepository.updateById(id, updateData);
    if (!updated) {
      throw new AppError(StatusCodes.NOT_FOUND, `Produkt o ID ${id} nie istnieje.`);
    }
    return updated;
  }
};
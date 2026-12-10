import mongoose from 'mongoose';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../exceptions/AppError.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

export const initService = {
  async initializeProducts(body: unknown) {
    //w sumie to nie wiem czy tylko dla niepustej bazy mozemy, jest mowa o sprawdzaniu duplikatow w przeslanym body wiec zamiast sprawdzac co juz jest to zablokujemy to
    const existingCount = await Product.countDocuments();
    if (existingCount > 0) throw new AppError(StatusCodes.CONFLICT, 'W bazie sa juz produkty, to dziala tylko dla pustej bazy');
    if (!Array.isArray(body) || body.length === 0) throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, 'Przeslana pusta tablice');

    const categories = await Category.find();
    const categoryById = new Map(categories.map((c) => [c._id.toString(), c._id]));
    const categoryByName = new Map(categories.map((c) => [c.name, c._id]));

    const seenNames = new Set<string>();
    const validProducts: Array<{
      name: string;
      description: string;
      unitPrice: number;
      unitWeight: number;
      category: string;
    }> = [];

    body.forEach((item, index) => {
      if (typeof item !== 'object' || item === null) throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: niepoprawny format obiektu.`);

      if (typeof item.name !== 'string' || item.name == '') throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: nazwa produktu musi być stringiem i nie moze byc pusta`);

      if (seenNames.has(item.name)) throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: zduplikowany produkt: ${item.name}`);
      seenNames.add(item.name);

      if (typeof item.description !== 'string' || item.description == '') throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: opis produktu musi być stringiem i nie moze byc pusty`);

      if (typeof item.unitPrice !== 'number' || !Number.isFinite(item.unitPrice) || item.unitPrice <= 0) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: cena musi byc wieksza od zera`);
      }

      if (typeof item.unitWeight !== 'number' || !Number.isFinite(item.unitWeight) || item.unitWeight <= 0) {
        throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: waga musi byc wieksza od zera`);
      }

      let categoryId = '';
      if (typeof item.category === 'string' && item.category !== '') {
        const c1 = categoryByName.get(item.category)?.toString() ?? '';
        const c2 = categoryById.get(item.category)?.toString() ?? '';
        categoryId = c1 || c2;
      }

      if (categoryId === '') throw new AppError(StatusCodes.UNPROCESSABLE_ENTITY, `${index}: kategoria "${item.category}" nie istnieje w bazie.`);

      validProducts.push({
        name: item.name,
        description: item.description,
        unitPrice: item.unitPrice,
        unitWeight: item.unitWeight,
        category: categoryId
      });
    });

    const initialized = await Product.insertMany(validProducts);
    return {
      message: 'Dane zainicjalizowano poprawnie',
      addedCount: initialized.length
    };
  }
};
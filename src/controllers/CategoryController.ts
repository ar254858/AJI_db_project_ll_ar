import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { categoryService } from '../services/CategoryService.js';

const categoryController = Router();

categoryController.get('/', async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(StatusCodes.OK).json(categories);
  } catch (err) {
    next(err);
  }
});

export default categoryController;
import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { categoryService } from '../managers/CategoryManager.js';
import { orderStatusService } from '../managers/OrderStatusManager.js';

const dictionaryController = Router();

dictionaryController.get('/categories', async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(StatusCodes.OK).json(categories);
  } catch (err) {
    next(err);
  }
});

dictionaryController.get('/order-statuses', async (req, res, next) => {
  try {
    const statuses = await orderStatusService.getAllOrderStatuses();
    res.status(StatusCodes.OK).json(statuses);
  } catch (err) {
    next(err);
  }
});

export default dictionaryController;
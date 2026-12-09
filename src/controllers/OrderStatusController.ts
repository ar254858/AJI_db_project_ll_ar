import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { orderStatusService } from '../services/OrderStatusService.js';

const orderStatusesController = Router();

orderStatusesController.get('/', async (req, res, next) => {
  try {
    const statuses = await orderStatusService.getAllOrderStatuses();
    res.status(StatusCodes.OK).json(statuses);
  } catch (err) {
    next(err);
  }
});

export default orderStatusesController;
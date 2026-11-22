import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { orderService } from '../managers/OrderManager.js';

const orderController = Router();

orderController.get('/', async (req, res, next) => {
  try {
    const query = {
      username: typeof req.query.username === 'string' ? req.query.username : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined
    };
    const orders = await orderService.getOrders(query);
    res.status(StatusCodes.OK).json(orders);
  } catch (err) {
    next(err);
  }
});

orderController.get('/:id', async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id as string);
    res.status(StatusCodes.OK).json(order);
  } catch (err) {
    next(err);
  }
});

orderController.post('/', async (req, res, next) => {
  try {
    const created = await orderService.createOrder(req.body);
    res.status(StatusCodes.CREATED).json(created);
  } catch (err) {
    next(err);
  }
});

orderController.patch('/:id/status', async (req, res, next) => {
  try {
    const updated = await orderService.changeOrderStatus(
      req.params.id as string,
      req.body?.status
    );
    res.status(StatusCodes.OK).json(updated);
  } catch (err) {
    next(err);
  }
});

export default orderController;
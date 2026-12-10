import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { initService } from '../services/InitService.js';

const initController = Router();

initController.post('/', async (req, res, next) => {
  try {
    const result = await initService.initializeProducts(req.body);
    res.status(StatusCodes.OK).json(result);
  } catch (err) {
    next(err);
  }
});

export default initController;
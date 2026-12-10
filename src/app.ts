import express from 'express';
import cors from 'cors';
import productController from './controllers/ProductController.js';
import orderController from './controllers/OrderController.js';
import orderStatusesController from './controllers/OrderStatusController.js';
import categoryController from './controllers/CategoryController.js';
import { errorHandler } from './exceptions/ErrorHandler.js';
import initController from './controllers/InitController.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/products', productController);
app.use('/orders', orderController);
app.use('/categories', categoryController);
app.use('/orderStatuses', orderStatusesController);
app.use('/init', initController);

app.use(errorHandler);

export default app;
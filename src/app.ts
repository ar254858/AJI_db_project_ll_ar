import express from 'express';
import cors from 'cors';
import productController from './controllers/ProductController.js';
import orderController from './controllers/OrderController.js';
import categoryAndStatusController from './controllers/CategoryAndStatusController.js';
import { errorHandler } from './exceptions/ErrorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/products', productController);
app.use('/orders', orderController);
app.use('/', categoryAndStatusController);

app.use(errorHandler);

export default app;
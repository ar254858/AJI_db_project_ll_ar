import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { productService } from '../managers/ProductManager.js';

const productController = Router();

productController.get('/', async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.status(StatusCodes.OK).json(products);
  } catch (err) {
    next(err);
  }
});

productController.get('/:id', async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id as string);
    res.status(StatusCodes.OK).json(product);
  } catch (err) {
    next(err);
  }
});

productController.post('/', async (req, res, next) => {
  try {
    const created = await productService.createProduct(req.body);
    res.status(StatusCodes.CREATED).json(created);
  } catch (err) {
    next(err);
  }
});

productController.patch('/:id', async (req, res, next) => {
  try {
    const updated = await productService.updateProduct(req.params.id as string, req.body);
    res.status(StatusCodes.OK).json(updated);
  } catch (err) {
    next(err);
  }
});

export default productController;
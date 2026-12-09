import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { productManager } from '../services/ProductService.js';
import { seoService } from '../services/SeoService.js';

const productController = Router();

productController.get('/', async (req, res, next) => {
  try {
    const products = await productManager.getAllProducts();
    res.status(StatusCodes.OK).json(products);
  } catch (err) {
    next(err);
  }
});

productController.get('/:id', async (req, res, next) => {
  try {
    const product = await productManager.getProductById(req.params.id as string);
    res.status(StatusCodes.OK).json(product);
  } catch (err) {
    next(err);
  }
});

productController.post('/', async (req, res, next) => {
  try {
    const created = await productManager.createProduct(req.body);
    res.status(StatusCodes.CREATED).json(created);
  } catch (err) {
    next(err);
  }
});

productController.patch('/:id', async (req, res, next) => {
  try {
    const updated = await productManager.updateProduct(req.params.id as string, req.body);
    res.status(StatusCodes.OK).json(updated);
  } catch (err) {
    next(err);
  }
});

productController.post('/:id/seo-description', async (req, res, next) => {
  try {
    const result = await seoService.generateSeoDescription(req.params.id as string);
    res.status(StatusCodes.OK).json(result);
  } catch (err) {
    next(err);
  }
});

export default productController;
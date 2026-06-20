import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  toggleProductStock,
} from '../controllers/productsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);

// Protected routes (vendor only)
router.post('/', authenticateToken, createProduct);
router.patch('/:id', authenticateToken, updateProduct);
router.patch('/:id/toggle', authenticateToken, toggleProductStock);

export default router;

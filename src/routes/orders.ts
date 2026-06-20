import { Router } from 'express';
import {
  getOrders,
  getOrder,
  createOrder,
  acceptOrder,
  assignRider,
  completeOrder,
  cancelOrder,
} from '../controllers/ordersController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getOrders);
router.get('/:id', getOrder);
router.post('/', createOrder);
router.patch('/:id/accept', acceptOrder);
router.patch('/:id/assign-rider', assignRider);
router.patch('/:id/complete', completeOrder);
router.patch('/:id/cancel', cancelOrder);

export default router;

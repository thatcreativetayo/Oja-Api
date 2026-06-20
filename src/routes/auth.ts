import { Router } from 'express';
import { sendOtp, verifyOtp, getMe } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

// Protected routes
router.get('/me', authenticateToken, getMe);

export default router;

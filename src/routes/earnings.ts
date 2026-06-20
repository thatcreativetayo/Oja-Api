import { Router, Request, Response } from 'express';
import Earning from '../models/Earning';
import { config } from '../config';

const router = Router();

// GET /api/earnings/me - Get rider's earnings summary
router.get('/me', async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'rider') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Only riders can access earnings',
        },
      });
    }

    const riderId = req.user.userId;

    // Get earnings summary
    const [settledEarnings, pendingEarnings, recentEarnings, totalDeliveries] = await Promise.all([
      // Total settled earnings
      Earning.aggregate([
        { $match: { riderId: riderId, status: 'settled' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      
      // Total pending earnings
      Earning.aggregate([
        { $match: { riderId: riderId, status: 'pending' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      
      // Recent earnings (last 10)
      Earning.find({ riderId })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('orderId', 'deliveryLocation')
        .lean(),
      
      // Total deliveries count
      Earning.countDocuments({ riderId }),
    ]);

    res.json({
      success: true,
      totalEarnings: settledEarnings[0]?.total || 0,
      pendingEarnings: pendingEarnings[0]?.total || 0,
      recentEarnings,
      totalDeliveries,
    });
  } catch (error) {
    console.error('[Earnings] Error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EARNINGS_FETCH_FAILED',
        message: 'Failed to fetch earnings',
      },
    });
  }
});

// PATCH /api/earnings/:id/settle - Admin settles earning
router.patch('/:id/settle', async (req: Request, res: Response) => {
  try {
    // Validate admin token
    const adminToken = req.headers['x-admin-token'];
    
    if (adminToken !== config.admin.token) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid admin token',
        },
      });
    }

    const { id } = req.params;

    // Update earning status
    const earning = await Earning.findByIdAndUpdate(
      id,
      { status: 'settled' },
      { new: true }
    );

    if (!earning) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Earning not found',
        },
      });
    }

    res.json({
      success: true,
      earning,
    });
  } catch (error) {
    console.error('[Earnings] Settle error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SETTLE_FAILED',
        message: 'Failed to settle earning',
      },
    });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import VendorProfile from '../models/VendorProfile';
import Order from '../models/Order';
import mongoose from 'mongoose';

const router = Router();

// GET /api/vendors/stats - Get vendor stats (vendor only)
router.get('/stats', async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'vendor') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Only vendors can access stats',
        },
      });
    }

    // Find vendor profile
    const vendorProfile = await VendorProfile.findOne({ userId: req.user.userId });

    if (!vendorProfile) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Vendor profile not found',
        },
      });
    }

    const vendorId = vendorProfile._id;

    // Fetch stats in parallel
    const [totalOrders, revenueResult, pendingOrders, recentOrders] = await Promise.all([
      // Total delivered orders
      Order.countDocuments({ vendorId, status: 'DELIVERED' }),
      
      // Total revenue from delivered orders
      Order.aggregate([
        { $match: { vendorId: new mongoose.Types.ObjectId(vendorId as string), status: 'DELIVERED' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      
      // Pending orders count
      Order.countDocuments({ vendorId, status: 'PENDING_ACCEPTANCE' }),
      
      // Recent delivered orders (last 5)
      Order.find({ vendorId, status: 'DELIVERED' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('items totalAmount deliveryLocation createdAt')
        .lean(),
    ]);

    res.json({
      success: true,
      totalOrders,
      totalRevenue: revenueResult[0]?.total || 0,
      pendingOrders,
      averageRating: vendorProfile.averageRating || 0,
      totalRatings: vendorProfile.totalRatings || 0,
      recentOrders,
    });
  } catch (error) {
    console.error('[Vendors] Stats error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'STATS_FAILED',
        message: 'Failed to fetch vendor stats',
      },
    });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import Rating from '../models/Rating';
import Order from '../models/Order';
import VendorProfile from '../models/VendorProfile';
import User from '../models/User';
import { validate } from '../middleware/validate';
import { RatingSchema } from '../schemas';
import { paginate } from '../utils/paginate';
import mongoose from 'mongoose';

const router = Router();

// POST /api/ratings - Create rating (buyer only)
router.post('/', validate(RatingSchema), async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'buyer') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Only buyers can submit ratings',
        },
      });
    }

    const { orderId, vendorRating, riderRating, comment } = req.body;

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Order not found',
        },
      });
    }

    // Validate order belongs to buyer
    if (order.buyerId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'You can only rate your own orders',
        },
      });
    }

    // Validate order is delivered
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATUS',
          message: 'Order must be delivered before rating',
        },
      });
    }

    // Check if rating already exists
    const existingRating = await Rating.findOne({ orderId });
    if (existingRating) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'RATING_EXISTS',
          message: 'Rating already submitted for this order',
        },
      });
    }

    // Create rating
    const rating = await Rating.create({
      orderId: new mongoose.Types.ObjectId(orderId),
      buyerId: new mongoose.Types.ObjectId(req.user.userId),
      vendorId: order.vendorId,
      riderId: order.riderId,
      vendorRating,
      riderRating,
      comment,
    });

    // Update vendor average rating
    const vendor = await VendorProfile.findById(order.vendorId);
    if (vendor) {
      const currentAvg = vendor.averageRating || 0;
      const currentTotal = vendor.totalRatings || 0;
      
      vendor.averageRating = (currentAvg * currentTotal + vendorRating) / (currentTotal + 1);
      vendor.totalRatings = currentTotal + 1;
      
      await vendor.save();
    }

    // Update rider average rating if provided
    if (riderRating && order.riderId) {
      const rider = await User.findById(order.riderId);
      if (rider) {
        const currentAvg = rider.riderAverageRating || 0;
        const currentTotal = rider.riderTotalRatings || 0;
        
        rider.riderAverageRating = (currentAvg * currentTotal + riderRating) / (currentTotal + 1);
        rider.riderTotalRatings = currentTotal + 1;
        
        await rider.save();
      }
    }

    res.status(201).json({
      success: true,
      rating,
    });
  } catch (error) {
    console.error('[Ratings] Create error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'RATING_FAILED',
        message: 'Failed to submit rating',
      },
    });
  }
});

// GET /api/ratings/vendor/:vendorId - Get vendor ratings (public)
router.get('/vendor/:vendorId', async (req: Request, res: Response) => {
  try {
    const { vendorId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await paginate(
      Rating,
      { vendorId: new mongoose.Types.ObjectId(vendorId) },
      {
        page,
        limit: Math.min(limit, 20),
        sort: { createdAt: -1 },
        populate: 'buyerId',
      }
    );

    // Filter to only show buyer name
    const filteredData = result.data.map((rating: any) => ({
      ...rating.toObject(),
      buyerId: {
        name: rating.buyerId?.name || 'Anonymous',
      },
    }));

    res.json({
      success: true,
      ratings: filteredData,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('[Ratings] Fetch error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_FAILED',
        message: 'Failed to fetch ratings',
      },
    });
  }
});

export default router;

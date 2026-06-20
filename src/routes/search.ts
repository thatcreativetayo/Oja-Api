import { Router, Request, Response } from 'express';

const router = Router();

// GET /api/search?q=xxx - Search vendors and products
router.get('/', async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    
    // Validate query
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      return res.json({
        success: true,
        vendors: [],
        products: [],
      });
    }

    const searchTerm = q.trim();
    const regex = new RegExp(searchTerm, 'i'); // Case-insensitive

    // Import models dynamically to avoid circular dependencies
    const VendorProfile = (await import('../models/VendorProfile')).default;
    const Product = (await import('../models/Product')).default;

    // Search vendors and products simultaneously
    const [vendors, products] = await Promise.all([
      // Search vendors
      VendorProfile.find({
        isOperational: true,
        $or: [
          { shopName: regex },
          { category: regex },
        ],
      })
        .select('shopName category landmark photoUrl')
        .limit(10)
        .lean(),
      
      // Search products
      Product.find({
        inStock: true,
        $or: [
          { name: regex },
          { description: regex },
        ],
      })
        .populate('vendorId', 'shopName landmark')
        .select('name price photoUrl description vendorId')
        .limit(20)
        .lean(),
    ]);

    res.json({
      success: true,
      vendors,
      products,
    });
  } catch (error) {
    console.error('[Search] Error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SEARCH_FAILED',
        message: 'Failed to perform search',
      },
    });
  }
});

export default router;

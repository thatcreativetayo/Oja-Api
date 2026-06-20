import { Request, Response } from 'express';
import Product from '../models/Product';

// Get products (with optional vendor filter)
export async function getProducts(req: Request, res: Response) {
  try {
    const { vendorId } = req.query;

    const filter: any = {};
    if (vendorId) {
      filter.vendorId = vendorId;
    }

    const products = await Product.find(filter)
      .populate('vendorId', 'shopName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: products,
    });
  } catch (error: any) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message,
    });
  }
}

// Get single product
export async function getProduct(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const product = await Product.findById(id).populate('vendorId', 'shopName landmark');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message,
    });
  }
}

// Create product (vendor only)
export async function createProduct(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { name, price, description, category, photoUrl, inStock } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name and price are required',
      });
    }

    const product = await Product.create({
      vendorId: userId,
      name,
      price,
      description,
      category,
      photoUrl,
      inStock: inStock !== undefined ? inStock : true,
      stockQuantity: inStock ? 10 : 0,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error: any) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message,
    });
  }
}

// Update product (vendor only)
export async function updateProduct(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    const updates = req.body;

    const product = await Product.findOne({ _id: id, vendorId: userId });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unauthorized',
      });
    }

    Object.assign(product, updates);
    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error: any) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message,
    });
  }
}

// Toggle product stock
export async function toggleProductStock(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const product = await Product.findOne({ _id: id, vendorId: userId });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unauthorized',
      });
    }

    product.inStock = !product.inStock;
    product.stockQuantity = product.inStock ? 10 : 0;
    await product.save();

    res.json({
      success: true,
      message: `Product ${product.inStock ? 'available' : 'unavailable'}`,
      data: product,
    });
  } catch (error: any) {
    console.error('Toggle product stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle product stock',
      error: error.message,
    });
  }
}

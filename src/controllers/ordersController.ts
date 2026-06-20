import { Request, Response } from 'express';
import Order from '../models/Order';
import { v4 as uuidv4 } from 'uuid';

// Get orders (filtered by user role)
export async function getOrders(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const userRole = (req as any).userRole;

    let filter: any = {};

    if (userRole === 'buyer') {
      filter.buyerId = userId;
    } else if (userRole === 'vendor') {
      filter.vendorId = userId;
    } else if (userRole === 'rider') {
      filter.riderId = userId;
    }

    const orders = await Order.find(filter)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber')
      .populate('riderId', 'name phoneNumber')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders,
    });
  } catch (error: any) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message,
    });
  }
}

// Get single order
export async function getOrder(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber')
      .populate('riderId', 'name phoneNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message,
    });
  }
}

// Create order (buyer only)
export async function createOrder(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { vendorId, items, totalAmount, deliveryLocation } = req.body;

    if (!vendorId || !items || !items.length || !totalAmount || !deliveryLocation) {
      return res.status(400).json({
        success: false,
        message: 'Vendor ID, items, total amount, and delivery location are required',
      });
    }

    const verificationToken = uuidv4();

    const order = await Order.create({
      buyerId: userId,
      vendorId,
      items,
      totalAmount,
      deliveryFee: 550,
      deliveryLocation,
      status: 'PENDING_ACCEPTANCE',
      paymentStatus: 'UNPAID',
      verificationToken,
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber');

    // TODO: Emit socket event to vendor

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: populatedOrder,
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message,
    });
  }
}

// Accept order (vendor only)
export async function acceptOrder(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, vendorId: userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized',
      });
    }

    if (order.status !== 'PENDING_ACCEPTANCE') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be accepted in current status',
      });
    }

    order.status = 'READY_FOR_PICKUP';
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber');

    // TODO: Emit socket event to riders and buyer

    res.json({
      success: true,
      message: 'Order accepted',
      data: populatedOrder,
    });
  } catch (error: any) {
    console.error('Accept order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept order',
      error: error.message,
    });
  }
}

// Assign rider (rider only)
export async function assignRider(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.status !== 'READY_FOR_PICKUP') {
      return res.status(400).json({
        success: false,
        message: 'Order is not ready for pickup',
      });
    }

    order.riderId = userId;
    order.status = 'OUT_FOR_DELIVERY';
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber')
      .populate('riderId', 'name phoneNumber');

    // TODO: Emit socket event to buyer and vendor

    res.json({
      success: true,
      message: 'Order assigned to rider',
      data: populatedOrder,
    });
  } catch (error: any) {
    console.error('Assign rider error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign rider',
      error: error.message,
    });
  }
}

// Complete order (rider only)
export async function completeOrder(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, riderId: userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized',
      });
    }

    if (order.status !== 'OUT_FOR_DELIVERY') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be completed in current status',
      });
    }

    order.status = 'DELIVERED';
    order.paymentStatus = 'PAID';
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber')
      .populate('riderId', 'name phoneNumber');

    // TODO: Create earning record for rider
    // TODO: Emit socket event to buyer and vendor

    res.json({
      success: true,
      message: 'Order completed',
      data: populatedOrder,
    });
  } catch (error: any) {
    console.error('Complete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete order',
      error: error.message,
    });
  }
}

// Cancel order
export async function cancelOrder(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      $or: [{ buyerId: userId }, { vendorId: userId }],
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or unauthorized',
      });
    }

    if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled',
      });
    }

    order.status = 'CANCELLED';
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('vendorId', 'shopName landmark photoUrl')
      .populate('buyerId', 'name phoneNumber')
      .populate('riderId', 'name phoneNumber');

    // TODO: Emit socket event

    res.json({
      success: true,
      message: 'Order cancelled',
      data: populatedOrder,
    });
  } catch (error: any) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel order',
      error: error.message,
    });
  }
}

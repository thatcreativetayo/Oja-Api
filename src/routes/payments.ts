import express from 'express';
import { authMiddleware } from '../middleware/auth';
import { initializeTransaction, verifyTransaction, verifyWebhookSignature } from '../utils/paystack';
import Order from '../models/Order';
import User from '../models/User';
import { getIO } from '../socket';

const router = express.Router();

// POST /api/payments/initiate — auth required (rider role triggers this at drop-off)
// Called when rider arrives and buyer needs payment details
router.post('/initiate', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only initiate if order is OUT_FOR_DELIVERY
    if (order.status !== 'OUT_FOR_DELIVERY') {
      return res.status(400).json({
        success: false,
        message: 'Payment can only be initiated when rider is at drop-off',
      });
    }

    // If already initiated, return existing bank account
    if (order.bankAccount) {
      return res.json({
        success: true,
        data: {
          reference: order.paystackReference,
          bankAccount: order.bankAccount,
          amountNaira: order.totalAmount,
          amountKobo: order.totalAmount * 100,
        },
      });
    }

    // Get buyer email — use phone-based email since buyers use phone auth
    const buyer = await User.findById(order.buyerId);
    const buyerEmail = `${buyer?.phoneNumber.replace('+', '')}@oja.app`;

    const result = await initializeTransaction({
      orderId: orderId.toString(),
      amountNaira: order.totalAmount,
      buyerEmail,
    });

    // Save reference and bank account to order
    order.paystackReference = result.reference;
    order.bankAccount = result.bankAccount;
    order.paymentStatus = 'PENDING_CONFIRMATION';
    await order.save();

    return res.json({
      success: true,
      data: {
        reference: result.reference,
        bankAccount: result.bankAccount,
        amountNaira: order.totalAmount,
        amountKobo: order.totalAmount * 100,
      },
    });
  } catch (err: any) {
    console.error('[Payment] Initiate error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to initiate payment' });
  }
});

// GET /api/payments/verify/:reference — auth required
// Poll this to check if payment has come in (fallback if webhook is slow)
router.get('/verify/:reference', authMiddleware, async (req, res) => {
  try {
    const { reference } = req.params;
    const result = await verifyTransaction(reference);

    if (result.status === 'success') {
      const order = await Order.findOneAndUpdate(
        { paystackReference: reference },
        {
          paymentStatus: 'PAID',
          status: 'DELIVERED',
          paidAt: new Date(),
          amountPaidKobo: result.amountKobo,
        },
        { new: true }
      );

      if (order) {
        // Notify vendor and rider via socket
        const io = getIO();
        if (order.vendorId) {
          io.to(order.vendorId.toString()).emit('order:paid', order);
        }
        if (order.riderId) {
          io.to(order.riderId.toString()).emit('order:paid', order);
        }
      }

      return res.json({ success: true, data: { paid: true, order } });
    }

    return res.json({ success: true, data: { paid: false, status: result.status } });
  } catch (err: any) {
    console.error('[Payment] Verification error:', err.message);
    return res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

// POST /api/payments/webhook — NO auth, raw body required
// Paystack calls this automatically when payment is confirmed
router.post('/webhook', async (req, res) => {
  // Always return 200 immediately — Paystack retries if it gets anything else
  res.sendStatus(200);

  try {
    const signature = req.headers['x-paystack-signature'] as string;
    
    if (!verifyWebhookSignature(req.body as Buffer, signature)) {
      console.warn('[Webhook] Invalid signature — ignoring');
      return;
    }

    const event = JSON.parse(req.body.toString());
    console.log(`[Webhook] Event: ${event.event}`);

    if (event.event === 'charge.success') {
      const reference = event.data.reference;
      const amountKobo = event.data.amount;

      const order = await Order.findOneAndUpdate(
        { paystackReference: reference, paymentStatus: { $ne: 'PAID' } },
        {
          paymentStatus: 'PAID',
          status: 'DELIVERED',
          paidAt: new Date(),
          amountPaidKobo: amountKobo,
        },
        { new: true }
      );

      if (!order) {
        console.log(`[Webhook] Order not found or already paid for ref: ${reference}`);
        return;
      }

      console.log(`[Webhook] Order ${order._id} marked PAID — ₦${amountKobo / 100}`);

      // Create rider earning record
      if (order.riderId) {
        const Earning = (await import('../models/Earning')).default;
        await Earning.create({
          riderId: order.riderId,
          orderId: order._id,
          amount: 500, // flat delivery fee
          status: 'pending',
        });
      }

      // Real-time notifications via socket
      const io = getIO();
      if (order.vendorId) {
        io.to(order.vendorId.toString()).emit('order:paid', {
          orderId: order._id,
          message: 'Payment confirmed for order ' + order._id,
        });
      }
      if (order.riderId) {
        io.to(order.riderId.toString()).emit('order:paid', {
          orderId: order._id,
          message: '₦500 added to your earnings',
        });
        io.to(order.riderId.toString()).emit('earnings:update', {
          amount: 500,
        });
      }
    }
  } catch (err: any) {
    console.error('[Webhook] Processing error:', err.message);
  }
});

// POST /api/payments/test-confirm — simulate payment (KEEP FOR TESTING)
router.post('/test-confirm', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      orderId,
      { 
        paymentStatus: 'PAID', 
        status: 'DELIVERED', 
        paidAt: new Date(),
        amountPaidKobo: (await Order.findById(orderId))?.totalAmount ? (await Order.findById(orderId))!.totalAmount * 100 : 0
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const io = getIO();
    if (order.vendorId) {
      io.to(order.vendorId.toString()).emit('order:paid', order);
    }
    if (order.riderId) {
      io.to(order.riderId.toString()).emit('order:paid', order);
    }

    return res.json({ success: true, data: order });
  } catch (err: any) {
    console.error('[Payment] Test confirm error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to confirm payment' });
  }
});

export default router;
